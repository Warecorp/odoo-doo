#!/usr/bin/env python3
"""
Odoo Gap Analysis Script
Performs three-way comparison: Odoo instance -> JSON files -> SQLite DB
Identifies which data needs to be exported or imported
"""
import xmlrpc.client
import json
import sqlite3
import os
from pathlib import Path
from collections import defaultdict
from datetime import datetime
import sys

# Color codes for terminal output
class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def connect_odoo(url, db, username, password):
    """Connect to Odoo instance via XML-RPC"""
    try:
        print(f"{Colors.OKBLUE}Connecting to Odoo at {url}...{Colors.ENDC}")
        common = xmlrpc.client.ServerProxy(f'{url}/xmlrpc/2/common')
        uid = common.authenticate(db, username, password, {})

        if not uid:
            raise Exception("Authentication failed")

        print(f"{Colors.OKGREEN}✓ Authenticated as user ID: {uid}{Colors.ENDC}")
        models = xmlrpc.client.ServerProxy(f'{url}/xmlrpc/2/object')
        return uid, models
    except Exception as e:
        print(f"{Colors.FAIL}✗ Connection failed: {e}{Colors.ENDC}")
        raise

def get_odoo_models(uid, db, password, models_proxy):
    """Query ir.model to get all installed models with record counts"""
    print(f"\n{Colors.HEADER}=== Scanning Odoo Instance ==={Colors.ENDC}")

    odoo_data = {}

    try:
        # Get all installed models (exclude transient wizard models)
        model_ids = models_proxy.execute_kw(
            db, uid, password,
            'ir.model', 'search',
            [[['transient', '=', False]]]
        )

        models_info = models_proxy.execute_kw(
            db, uid, password,
            'ir.model', 'read',
            [model_ids],
            {'fields': ['model', 'name']}
        )

        print(f"Found {len(models_info)} models in Odoo")

        # Get record count for each model
        for model_info in models_info:
            model_name = model_info['model']
            display_name = model_info['name']

            try:
                # Count records (including archived)
                count = models_proxy.execute_kw(
                    db, uid, password,
                    model_name, 'search_count',
                    [[]],
                    {'context': {'active_test': False}}
                )

                if count > 0:  # Only include models with data
                    odoo_data[model_name] = {
                        'count': count,
                        'display_name': display_name
                    }
            except Exception as e:
                # Some models may not support search (access rights, etc.)
                pass

        print(f"{Colors.OKGREEN}✓ Found {len(odoo_data)} models with data{Colors.ENDC}")
        return odoo_data

    except Exception as e:
        print(f"{Colors.FAIL}✗ Failed to scan Odoo models: {e}{Colors.ENDC}")
        raise

def scan_json_files(odoo_data_dir):
    """Scan JSON files in odoo-data directory"""
    print(f"\n{Colors.HEADER}=== Scanning JSON Files ==={Colors.ENDC}")
    print(f"Directory: {odoo_data_dir}")

    json_data = {}

    # Map JSON filenames to Odoo model names
    for json_file in Path(odoo_data_dir).rglob('*.json'):
        if json_file.parent.name == 'binaries':
            continue  # Skip binary metadata files

        try:
            with open(json_file, 'r', encoding='utf-8') as f:
                records = json.load(f)

            if not isinstance(records, list):
                continue

            # Convert filename to model name (e.g., hr_employee.json -> hr.employee)
            model_name = json_file.stem.replace('_', '.')

            json_data[model_name] = {
                'count': len(records),
                'file': str(json_file.relative_to(odoo_data_dir)),
                'category': json_file.parent.name
            }
        except Exception as e:
            print(f"{Colors.WARNING}⚠ Error reading {json_file}: {e}{Colors.ENDC}")

    print(f"{Colors.OKGREEN}✓ Found {len(json_data)} JSON files with data{Colors.ENDC}")
    return json_data

def scan_sqlite_db(db_path):
    """Query SQLite database for table counts"""
    print(f"\n{Colors.HEADER}=== Scanning SQLite Database ==={Colors.ENDC}")
    print(f"Database: {db_path}")

    sqlite_data = {}

    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()

        # Get all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
        tables = cursor.fetchall()

        for (table_name,) in tables:
            # Get row count
            cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
            count = cursor.fetchone()[0]

            # Try to map table name back to Odoo model name
            # Tables are typically named: category_model_name
            # e.g., employees_hr_employee -> hr.employee
            parts = table_name.split('_', 1)
            if len(parts) == 2:
                model_name = parts[1].replace('_', '.')
            else:
                model_name = table_name.replace('_', '.')

            sqlite_data[model_name] = {
                'count': count,
                'table': table_name
            }

        conn.close()
        print(f"{Colors.OKGREEN}✓ Found {len(sqlite_data)} tables with data{Colors.ENDC}")
        return sqlite_data

    except Exception as e:
        print(f"{Colors.FAIL}✗ Failed to scan SQLite database: {e}{Colors.ENDC}")
        raise

def perform_gap_analysis(odoo_data, json_data, sqlite_data):
    """Compare three data sources and categorize gaps"""
    print(f"\n{Colors.HEADER}=== Gap Analysis ==={Colors.ENDC}")

    results = {
        'SYNCED': [],
        'STALE': [],
        'EXPORT_NEEDED': [],
        'IMPORT_NEEDED': [],
        'ODOO_ONLY': []
    }

    # Get all unique model names
    all_models = set(odoo_data.keys()) | set(json_data.keys()) | set(sqlite_data.keys())

    for model in sorted(all_models):
        odoo_count = odoo_data.get(model, {}).get('count', 0)
        json_count = json_data.get(model, {}).get('count', 0)
        sqlite_count = sqlite_data.get(model, {}).get('count', 0)

        status = {
            'model': model,
            'odoo_count': odoo_count,
            'json_count': json_count,
            'sqlite_count': sqlite_count,
            'display_name': odoo_data.get(model, {}).get('display_name', model)
        }

        # Categorize
        if model in odoo_data and model in json_data and model in sqlite_data:
            if odoo_count == json_count == sqlite_count:
                results['SYNCED'].append(status)
            else:
                results['STALE'].append(status)
        elif model in odoo_data and model not in json_data:
            results['EXPORT_NEEDED'].append(status)
        elif model in json_data and model not in sqlite_data:
            results['IMPORT_NEEDED'].append(status)
        elif model in odoo_data and model not in sqlite_data:
            results['ODOO_ONLY'].append(status)

    return results

def print_results(results):
    """Print formatted gap analysis results"""
    print(f"\n{Colors.BOLD}{'='*100}{Colors.ENDC}")
    print(f"{Colors.BOLD}GAP ANALYSIS REPORT{Colors.ENDC}")
    print(f"{Colors.BOLD}{'='*100}{Colors.ENDC}")

    # Summary
    print(f"\n{Colors.HEADER}SUMMARY:{Colors.ENDC}")
    print(f"  {Colors.OKGREEN}✓ SYNCED:{Colors.ENDC}         {len(results['SYNCED'])} models")
    print(f"  {Colors.WARNING}⚠ STALE:{Colors.ENDC}          {len(results['STALE'])} models")
    print(f"  {Colors.FAIL}✗ EXPORT_NEEDED:{Colors.ENDC}  {len(results['EXPORT_NEEDED'])} models")
    print(f"  {Colors.WARNING}→ IMPORT_NEEDED:{Colors.ENDC}  {len(results['IMPORT_NEEDED'])} models")
    print(f"  {Colors.OKCYAN}◆ ODOO_ONLY:{Colors.ENDC}      {len(results['ODOO_ONLY'])} models")

    # Detailed results
    for category in ['EXPORT_NEEDED', 'STALE', 'IMPORT_NEEDED', 'ODOO_ONLY', 'SYNCED']:
        if results[category]:
            print(f"\n{Colors.BOLD}{category}:{Colors.ENDC}")
            print(f"{'Model':<40} {'Odoo':<10} {'JSON':<10} {'SQLite':<10}")
            print("-" * 70)

            for item in results[category]:
                model = item['model']
                odoo = str(item['odoo_count']) if item['odoo_count'] else '-'
                json_count = str(item['json_count']) if item['json_count'] else '-'
                sqlite = str(item['sqlite_count']) if item['sqlite_count'] else '-'

                # Color code based on category
                if category == 'SYNCED':
                    color = Colors.OKGREEN
                elif category == 'EXPORT_NEEDED':
                    color = Colors.FAIL
                elif category == 'STALE':
                    color = Colors.WARNING
                else:
                    color = Colors.OKCYAN

                print(f"{color}{model:<40}{Colors.ENDC} {odoo:<10} {json_count:<10} {sqlite:<10}")

def save_json_report(results, output_file):
    """Save gap analysis results to JSON file"""
    report = {
        'timestamp': datetime.now().isoformat(),
        'summary': {
            'synced': len(results['SYNCED']),
            'stale': len(results['STALE']),
            'export_needed': len(results['EXPORT_NEEDED']),
            'import_needed': len(results['IMPORT_NEEDED']),
            'odoo_only': len(results['ODOO_ONLY'])
        },
        'details': results
    }

    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(report, f, indent=2)

    print(f"\n{Colors.OKGREEN}✓ JSON report saved to: {output_file}{Colors.ENDC}")

def main():
    # Odoo connection details (read from environment or hardcode)
    url = os.getenv('ODOO_URL', 'https://warecorp.odoo.com')
    db = os.getenv('ODOO_DB', 'warecorp-odoo-main-3622775')
    username = os.getenv('ODOO_USERNAME', 'mark.teskey@warecorp.com')
    password = os.getenv('ODOO_API_KEY', 'd44ed93950f835ffb7dac1d46ab44e522f8512c7')

    # Paths
    odoo_data_dir = Path('/home/markteskey/odoo-legacy/odoo-data')
    sqlite_db_path = Path('/home/markteskey/odoo-doo/backend/database.sqlite')
    output_file = Path('gap-analysis-report.json')

    try:
        # Connect to Odoo
        uid, models_proxy = connect_odoo(url, db, username, password)

        # Gather data from three sources
        odoo_data = get_odoo_models(uid, db, password, models_proxy)
        json_data = scan_json_files(odoo_data_dir)
        sqlite_data = scan_sqlite_db(sqlite_db_path)

        # Perform gap analysis
        results = perform_gap_analysis(odoo_data, json_data, sqlite_data)

        # Print results
        print_results(results)

        # Save JSON report
        save_json_report(results, output_file)

        print(f"\n{Colors.OKGREEN}✓ Gap analysis completed successfully!{Colors.ENDC}")

        # Exit with code 0 if no gaps, 1 if gaps found
        has_gaps = (len(results['EXPORT_NEEDED']) > 0 or
                   len(results['STALE']) > 0 or
                   len(results['IMPORT_NEEDED']) > 0)
        sys.exit(1 if has_gaps else 0)

    except Exception as e:
        print(f"\n{Colors.FAIL}✗ Gap analysis failed: {e}{Colors.ENDC}")
        sys.exit(2)

if __name__ == '__main__':
    main()
