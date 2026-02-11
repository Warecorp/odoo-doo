#!/usr/bin/env python3
"""Quick script to export documents.folder data"""
import xmlrpc.client
import json
import os
from pathlib import Path

# Odoo connection
url = os.getenv('ODOO_URL', 'https://warecorp.odoo.com')
db = os.getenv('ODOO_DB', 'warecorp-odoo-main-3622775')
username = os.getenv('ODOO_USERNAME', 'mark.teskey@warecorp.com')
password = os.getenv('ODOO_API_KEY', 'd44ed93950f835ffb7dac1d46ab44e522f8512c7')

print("Connecting to Odoo...")
common = xmlrpc.client.ServerProxy(f'{url}/xmlrpc/2/common')
uid = common.authenticate(db, username, password, {})
models = xmlrpc.client.ServerProxy(f'{url}/xmlrpc/2/object')

print("Fetching documents.folder...")
folder_ids = models.execute_kw(db, uid, password, 'documents.folder', 'search', [[]])
folders = models.execute_kw(db, uid, password, 'documents.folder', 'read', [folder_ids])

output_file = Path('/home/markteskey/odoo-legacy/odoo-data/documents/documents_folder.json')
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(folders, f, indent=2, default=str, ensure_ascii=False)

print(f"✓ Exported {len(folders)} folders to {output_file}")
