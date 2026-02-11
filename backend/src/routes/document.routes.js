import express from 'express';
import DocumentModel from '../models/document.model.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Get all documents
router.get('/', (req, res) => {
  try {
    const { limit, offset, type, folder_id } = req.query;
    const documents = DocumentModel.getAll({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      type,
      folder_id: folder_id ? parseInt(folder_id) : undefined
    });
    res.json({ data: documents });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get tags
router.get('/tags', (req, res) => {
  try {
    const tags = DocumentModel.getTags();
    res.json({ data: tags });
  } catch (error) {
    console.error('Error fetching tags:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get folders
router.get('/folders', (req, res) => {
  try {
    const folders = DocumentModel.getFolders();
    res.json({ data: folders });
  } catch (error) {
    console.error('Error fetching folders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get folder tree (root level or specific parent)
router.get('/folders/tree', (req, res) => {
  try {
    const { parent_id } = req.query;
    const folders = DocumentModel.getFolderTree(parent_id ? parseInt(parent_id) : null);
    res.json({ data: folders });
  } catch (error) {
    console.error('Error fetching folder tree:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get folder contents (subfolders + files)
router.get('/folders/:id/contents', (req, res) => {
  try {
    const contents = DocumentModel.getFolderContents(parseInt(req.params.id));
    res.json(contents);
  } catch (error) {
    console.error('Error fetching folder contents:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const stats = DocumentModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching document stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Download/view a document
router.get('/:id/download', (req, res) => {
  try {
    const document = DocumentModel.getById(parseInt(req.params.id));

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // If it's a URL type, redirect
    if (document.type === 'url' && document.url) {
      return res.redirect(document.url);
    }

    // For binary files, serve from binaries directory
    if (document.type === 'binary') {
      // Use the binaries symlink which points to /home/markteskey/odoo-legacy/odoo-data/binaries
      const binariesPath = path.join(__dirname, '../../../binaries/documents_document');
      const filename = `documents_document_${document.id}_datas`;

      // Check if directory exists
      if (!fs.existsSync(binariesPath)) {
        return res.status(404).json({ error: 'Binaries directory not found' });
      }

      // Try to find the file with any extension
      const files = fs.readdirSync(binariesPath);
      const matchingFile = files.find(f => f.startsWith(filename));

      if (!matchingFile) {
        return res.status(404).json({
          error: 'File not found on disk',
          debug: { path: binariesPath, searchPattern: filename }
        });
      }

      const filePath = path.join(binariesPath, matchingFile);

      // Set appropriate headers
      res.setHeader('Content-Type', document.mimetype || 'application/octet-stream');
      res.setHeader('Content-Disposition', `inline; filename="${document.datas_fname || document.name}"`);

      // Stream the file
      const fileStream = fs.createReadStream(filePath);
      fileStream.on('error', (err) => {
        console.error('Error streaming file:', err);
        res.status(500).json({ error: 'Error reading file' });
      });
      fileStream.pipe(res);
    } else {
      res.status(400).json({ error: 'Document type not supported' });
    }
  } catch (error) {
    console.error('Error downloading document:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
