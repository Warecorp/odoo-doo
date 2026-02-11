#!/usr/bin/env python3
"""
Odoo Gap Export Script
Exports missing/stale models identified by gap analysis
Handles binary fields separately to avoid UTF-8 errors
"""
import xmlrpc.client
import json
import base64
import os
from pathlib import Path
from datetime import datetime
import sys

class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

class OdooExporter:
    def __init__(self, url, db, username, password, output_dir):
        self.url = url
        self.db = db
        self.username = username
        self.password = password
        self.output_dir = Path(output_dir)
        self.uid = None
        self.models = None
        self.common = None
        self.export_stats = {}

    def connect(self):
        """Connect to Odoo via XML-RPC"""
        try:
            print(f"{Colors.OKBLUE}Connecting to Odoo at {self.url}...{Colors.ENDC}")
            self.common = xmlrpc.client.ServerProxy(f'{self.url}/xmlrpc/2/common')
            self.uid = self.common.authenticate(self.db, self.username, self.password, {})

            if not self.uid:
                raise Exception("Authentication failed")

            print(f"{Colors.OKGREEN}✓ Authenticated as user ID: {self.uid}{Colors.ENDC}")
            self.models = xmlrpc.client.ServerProxy(f'{self.url}/xmlrpc/2/object')
            return True
        except Exception as e:
            print(f"{Colors.FAIL}✗ Connection failed: {e}{Colors.ENDC}")
            raise

    def get_model_fields(self, model_name):
        """Get all fields for a model"""
        try:
            fields = self.models.execute_kw(
                self.db, self.uid, self.password,
                model_name, 'fields_get',
                [], {'attributes': ['string', 'type', 'relation']}
            )
            return fields
        except Exception as e:
            print(f"{Colors.WARNING}⚠ Could not get fields for {model_name}: {e}{Colors.ENDC}")
            return {}

    def save_binary_file(self, data, field_name, record_id, model_name, filename_hint=None):
        """Save binary data to file and return file reference"""
        if not data:
            return None

        # Skip if data is not a string (it's JSON, not binary)
        if not isinstance(data, str):
            return None

        try:
            # Create directory for this model's binaries
            binary_dir = self.output_dir / 'binaries' / model_name.replace('.', '_')
            binary_dir.mkdir(parents=True, exist_ok=True)

            # Determine file extension
            file_ext = 'bin'

            # Try to get extension from filename hint
            if filename_hint and isinstance(filename_hint, str) and '.' in filename_hint:
                file_ext = filename_hint.rsplit('.', 1)[-1].lower()
                # Clean the extension (max 10 chars, alphanumeric only)
                file_ext = ''.join(c for c in file_ext if c.isalnum())[:10]
                if not file_ext:
                    file_ext = 'bin'
            else:
                # Guess based on field name
                field_lower = field_name.lower()
                if 'image' in field_lower or 'avatar' in field_lower or 'photo' in field_lower:
                    file_ext = 'png'
                elif 'pdf' in field_lower:
                    file_ext = 'pdf'
                elif 'doc' in field_lower:
                    file_ext = 'doc'

            # Generate filename
            filename = f"{model_name.replace('.', '_')}_{record_id}_{field_name}.{file_ext}"
            filepath = binary_dir / filename

            # Decode base64 and write file
            binary_data = base64.b64decode(data)
            with open(filepath, 'wb') as f:
                f.write(binary_data)

            return f"FILE:{filepath.relative_to(self.output_dir)}"
        except Exception as e:
            print(f"{Colors.WARNING}  ⚠ Failed to save binary for {model_name}.{field_name}: {e}{Colors.ENDC}")
            return None

    def export_model(self, model_name, category, batch_size=1000):
        """Export a model to JSON with batched reads"""
        try:
            print(f"\n{Colors.OKBLUE}Exporting {model_name}...{Colors.ENDC}")

            # Get model fields
            fields_info = self.get_model_fields(model_name)
            if not fields_info:
                print(f"{Colors.WARNING}⚠ No fields found for {model_name}, skipping{Colors.ENDC}")
                return 0

            # Identify binary/image fields to exclude from initial read
            binary_fields = [
                field for field, info in fields_info.items()
                if info.get('type') in ['binary', 'image']
            ]

            # Get non-binary fields for initial read
            safe_fields = [f for f in fields_info.keys() if f not in binary_fields]

            # Search for all records (including archived)
            record_ids = self.models.execute_kw(
                self.db, self.uid, self.password,
                model_name, 'search',
                [[]],
                {'context': {'active_test': False}}
            )

            if not record_ids:
                print(f"{Colors.WARNING}⚠ No records found for {model_name}{Colors.ENDC}")
                return 0

            print(f"  Found {len(record_ids)} records")

            # Batched reading for large datasets
            all_records = []

            if len(record_ids) > batch_size:
                print(f"  Using batched export ({batch_size} records per batch)...")
                for i in range(0, len(record_ids), batch_size):
                    batch_ids = record_ids[i:i + batch_size]
                    try:
                        batch_records = self.models.execute_kw(
                            self.db, self.uid, self.password,
                            model_name, 'read',
                            [batch_ids],
                            {'fields': safe_fields, 'context': {'active_test': False}}
                        )
                        all_records.extend(batch_records)
                        print(f"  Fetched {len(all_records)}/{len(record_ids)} records...")
                    except Exception as batch_error:
                        print(f"{Colors.FAIL}  ✗ Failed batch {i}-{i+batch_size}: {batch_error}{Colors.ENDC}")
                        continue
                records = all_records
            else:
                # Read all at once for small datasets
                records = self.models.execute_kw(
                    self.db, self.uid, self.password,
                    model_name, 'read',
                    [record_ids],
                    {'fields': safe_fields, 'context': {'active_test': False}}
                )

            # Handle binary fields separately (if any exist and we got records)
            if binary_fields and records:
                print(f"  Processing {len(binary_fields)} binary fields...")
                for record in records:
                    record_id = record['id']

                    # Read binary fields one at a time for this record
                    for binary_field in binary_fields:
                        try:
                            binary_data = self.models.execute_kw(
                                self.db, self.uid, self.password,
                                model_name, 'read',
                                [[record_id]],
                                {'fields': [binary_field]}
                            )

                            if binary_data and binary_data[0].get(binary_field):
                                # Try to get filename hint
                                filename_hint = None
                                for name_field in ['name', 'filename', 'datas_fname', 'file_name']:
                                    if name_field in record and record[name_field]:
                                        filename_hint = record[name_field]
                                        break

                                # Save binary file
                                file_ref = self.save_binary_file(
                                    binary_data[0][binary_field],
                                    binary_field,
                                    record_id,
                                    model_name,
                                    filename_hint
                                )

                                record[binary_field] = file_ref
                            else:
                                record[binary_field] = None
                        except Exception as e:
                            print(f"{Colors.WARNING}  ⚠ Error reading binary field {binary_field} for record {record_id}: {e}{Colors.ENDC}")
                            record[binary_field] = None

            # Track active vs archived
            active_count = sum(1 for r in records if r.get('active', True))
            archived_count = len(records) - active_count

            # Create category directory
            category_dir = self.output_dir / category
            category_dir.mkdir(parents=True, exist_ok=True)

            # Save to JSON
            output_file = category_dir / f"{model_name.replace('.', '_')}.json"
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(records, f, indent=2, default=str, ensure_ascii=False)

            print(f"{Colors.OKGREEN}  ✓ Exported {len(records)} records ({active_count} active, {archived_count} archived){Colors.ENDC}")
            print(f"    Saved to: {output_file.relative_to(self.output_dir)}")

            self.export_stats[model_name] = {
                'total': len(records),
                'active': active_count,
                'archived': archived_count,
                'file': str(output_file.relative_to(self.output_dir))
            }
            return len(records)

        except Exception as e:
            print(f"{Colors.FAIL}✗ Failed to export {model_name}: {e}{Colors.ENDC}")
            self.export_stats[model_name] = f"ERROR: {str(e)}"
            return 0

    def export_priority_models(self):
        """Export high-priority models identified in the plan"""

        # Define models to export by category
        models_to_export = {
            'accounting': [
                'account.account',
                'account.journal',
                'account.move',
                'account.move.line',
                'account.payment',
                'account.analytic.account',
                'account.tax',
                'account.fiscal.position',
            ],
            'time_off': [
                'hr.leave.type',
                'hr.leave',
                'hr.leave.allocation',
            ],
            'users': [
                'res.users',
            ],
            'purchase': [
                'purchase.order',
                'purchase.order.line',
            ],
            'inventory': [
                'stock.picking',
                'stock.move',
                'stock.move.line',
                'stock.location',
                'stock.warehouse',
                'stock.picking.type',
            ],
            'helpdesk': [
                'helpdesk.ticket',
                'helpdesk.team',
                'helpdesk.stage',
                'helpdesk.tag',
            ],
            'documents': [
                'documents.document',  # Re-export to fix binary issues
            ],
        }

        print(f"\n{Colors.HEADER}{'='*80}{Colors.ENDC}")
        print(f"{Colors.HEADER}EXPORTING PRIORITY MODELS{Colors.ENDC}")
        print(f"{Colors.HEADER}{'='*80}{Colors.ENDC}")

        total_exported = 0

        for category, models in models_to_export.items():
            print(f"\n{Colors.BOLD}=== {category.upper()} ==={Colors.ENDC}")

            for model in models:
                try:
                    count = self.export_model(model, category)
                    total_exported += count
                except Exception as e:
                    print(f"{Colors.FAIL}✗ Error exporting {model}: {e}{Colors.ENDC}")
                    continue

        return total_exported

    def generate_report(self):
        """Generate export summary report"""
        report_file = self.output_dir / 'export_report.json'

        # Calculate totals
        total_records = 0
        total_active = 0
        total_archived = 0
        successful = 0
        errors = []

        for model, stats in self.export_stats.items():
            if isinstance(stats, dict):
                total_records += stats.get('total', 0)
                total_active += stats.get('active', 0)
                total_archived += stats.get('archived', 0)
                successful += 1
            else:
                errors.append({model: stats})

        report = {
            'export_date': datetime.now().isoformat(),
            'odoo_url': self.url,
            'database': self.db,
            'totals': {
                'models_exported': successful,
                'models_failed': len(errors),
                'total_records': total_records,
                'active_records': total_active,
                'archived_records': total_archived
            },
            'statistics': self.export_stats,
            'errors': errors
        }

        with open(report_file, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2)

        print(f"\n{Colors.HEADER}{'='*80}{Colors.ENDC}")
        print(f"{Colors.HEADER}EXPORT SUMMARY{Colors.ENDC}")
        print(f"{Colors.HEADER}{'='*80}{Colors.ENDC}")
        print(f"Total models exported: {Colors.OKGREEN}{successful}{Colors.ENDC}")
        print(f"Total records exported: {Colors.OKGREEN}{total_records}{Colors.ENDC}")
        print(f"  → Active: {total_active}")
        print(f"  → Archived: {total_archived}")

        if errors:
            print(f"\n{Colors.FAIL}Errors: {len(errors)}{Colors.ENDC}")
            for error in errors:
                for model, msg in error.items():
                    print(f"  • {model}: {msg}")

        print(f"\n{Colors.OKGREEN}✓ Report saved to: {report_file.relative_to(self.output_dir)}{Colors.ENDC}")

def main():
    # Odoo connection details
    url = os.getenv('ODOO_URL', 'https://warecorp.odoo.com')
    db = os.getenv('ODOO_DB', 'warecorp-odoo-main-3622775')
    username = os.getenv('ODOO_USERNAME', 'mark.teskey@warecorp.com')
    password = os.getenv('ODOO_API_KEY', 'd44ed93950f835ffb7dac1d46ab44e522f8512c7')

    # Output directory
    output_dir = Path('/home/markteskey/odoo-legacy/odoo-data')

    try:
        # Create exporter
        exporter = OdooExporter(url, db, username, password, output_dir)

        # Connect to Odoo
        exporter.connect()

        # Export priority models
        total = exporter.export_priority_models()

        # Generate report
        exporter.generate_report()

        print(f"\n{Colors.OKGREEN}✓ Export completed successfully! ({total} total records){Colors.ENDC}")
        sys.exit(0)

    except Exception as e:
        print(f"\n{Colors.FAIL}✗ Export failed: {e}{Colors.ENDC}")
        sys.exit(1)

if __name__ == '__main__':
    main()
