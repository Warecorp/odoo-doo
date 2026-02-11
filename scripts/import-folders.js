#!/usr/bin/env node
/**
 * Extract folder information from documents_document.json and import to database
 */

import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ODOO_DATA_PATH = '/home/markteskey/odoo-legacy/odoo-data';
const DB_PATH = path.join(__dirname, '../backend/database.sqlite');

console.log('📁 Extracting folders from documents...\n');

// Read documents JSON
const docsPath = path.join(ODOO_DATA_PATH, 'documents/documents_document.json');
const docs = JSON.parse(fs.readFileSync(docsPath, 'utf8'));

// Extract unique folders
const folders = new Map();

for (const doc of docs) {
  if (doc.folder_id && Array.isArray(doc.folder_id) && doc.folder_id.length >= 2) {
    const [folderId, folderName] = doc.folder_id;
    if (!folders.has(folderId)) {
      folders.set(folderId, {
        id: folderId,
        name: folderName
      });
    }
  }
}

console.log(`Found ${folders.size} unique folders\n`);

// Open database and import
const db = new Database(DB_PATH);

// Clear existing folders
db.prepare('DELETE FROM documents_folder').run();

// Insert folders
const insertFolder = db.prepare(`
  INSERT INTO documents_folder (id, name)
  VALUES (?, ?)
`);

const insertMany = db.transaction((folders) => {
  for (const folder of folders) {
    insertFolder.run(folder.id, folder.name);
  }
});

insertMany(Array.from(folders.values()));

console.log('✓ Folders imported successfully\n');

// Show summary
const stats = db.prepare(`
  SELECT
    f.id,
    f.name,
    COUNT(d.id) as doc_count
  FROM documents_folder f
  LEFT JOIN documents_document d ON d.folder_id = f.id
  GROUP BY f.id
  ORDER BY doc_count DESC
  LIMIT 10
`).all();

console.log('Top 10 folders by document count:');
for (const stat of stats) {
  console.log(`  [${stat.id}] ${stat.name}: ${stat.doc_count} documents`);
}

db.close();
console.log('\n✓ Done!');
