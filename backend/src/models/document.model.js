import db from '../database/db.js';

class DocumentModel {
  getAll(options = {}) {
    const { limit = 100, offset = 0, type, folder_id } = options;

    let sql = `
      SELECT
        d.*,
        f.name as folder_name
      FROM documents_document d
      LEFT JOIN documents_folder f ON d.folder_id = f.id
      WHERE d.active = 1
        AND d.type != 'folder'
    `;

    const params = [];

    if (type) {
      sql += ' AND d.type = ?';
      params.push(type);
    }

    if (folder_id) {
      sql += ' AND d.folder_id = ?';
      params.push(folder_id);
    }

    sql += ' ORDER BY d.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    return db.get().prepare(`
      SELECT * FROM documents_document
      WHERE id = ? AND active = 1
    `).get(id);
  }

  getTags() {
    return db.get().prepare(`
      SELECT
        t.*,
        COUNT(rel.document_id) as document_count
      FROM documents_tag t
      LEFT JOIN documents_document_tag_rel rel ON t.id = rel.tag_id
      GROUP BY t.id
      ORDER BY t.name
    `).all();
  }

  getFolders() {
    return db.get().prepare(`
      SELECT
        f.id,
        f.name,
        COUNT(d.id) as document_count
      FROM documents_folder f
      LEFT JOIN documents_document d ON d.folder_id = f.id AND d.active = 1
      GROUP BY f.id
      ORDER BY document_count DESC, f.name
    `).all();
  }

  getFolderTree(parentId = null) {
    // Get folders at this level
    const folders = db.get().prepare(`
      SELECT
        d.id,
        d.name,
        d.folder_id,
        (SELECT COUNT(*) FROM documents_document
         WHERE folder_id = d.id AND type != 'folder' AND active = 1) as file_count,
        (SELECT COUNT(*) FROM documents_document
         WHERE folder_id = d.id AND type = 'folder' AND active = 1) as subfolder_count
      FROM documents_document d
      WHERE d.type = 'folder'
        AND d.active = 1
        AND ${parentId ? 'd.folder_id = ?' : 'd.folder_id IS NULL'}
      ORDER BY d.name
    `).all(parentId ? [parentId] : []);

    return folders;
  }

  getFolderContents(folderId) {
    // Get subfolders
    const subfolders = db.get().prepare(`
      SELECT
        d.id,
        d.name,
        d.type,
        (SELECT COUNT(*) FROM documents_document
         WHERE folder_id = d.id AND type != 'folder' AND active = 1) as file_count,
        (SELECT COUNT(*) FROM documents_document
         WHERE folder_id = d.id AND type = 'folder' AND active = 1) as subfolder_count
      FROM documents_document d
      WHERE d.type = 'folder'
        AND d.folder_id = ?
        AND d.active = 1
      ORDER BY d.name
    `).all(folderId);

    // Get files in this folder
    const files = db.get().prepare(`
      SELECT
        d.*,
        parent.name as folder_name
      FROM documents_document d
      LEFT JOIN documents_document parent ON d.folder_id = parent.id
      WHERE d.folder_id = ?
        AND d.type != 'folder'
        AND d.active = 1
      ORDER BY d.name
    `).all(folderId);

    return { subfolders, files };
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM documents_document WHERE active = 1) as total_documents,
        (SELECT COUNT(DISTINCT folder_id) FROM documents_document WHERE active = 1 AND folder_id IS NOT NULL) as total_folders,
        (SELECT COUNT(*) FROM documents_tag) as total_tags,
        (SELECT COUNT(*) FROM documents_document WHERE type = 'binary' AND active = 1) as files,
        (SELECT COUNT(*) FROM documents_document WHERE type = 'url' AND active = 1) as links,
        (SELECT SUM(file_size) FROM documents_document WHERE active = 1) as total_size
    `).get();
  }
}

export default new DocumentModel();
