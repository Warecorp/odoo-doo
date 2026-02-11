/**
 * Knowledge Base Routes
 * API endpoints for knowledge articles
 */

import express from 'express';
import KnowledgeModel from '../models/knowledge.model.js';

const router = express.Router();

/**
 * GET /api/knowledge/articles
 * Get all articles (flat list)
 */
router.get('/articles', (req, res) => {
  try {
    const articles = KnowledgeModel.getAllArticles();
    res.json({
      success: true,
      count: articles.length,
      articles
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch articles'
    });
  }
});

/**
 * GET /api/knowledge/tree
 * Get article tree structure (hierarchical)
 */
router.get('/tree', (req, res) => {
  try {
    const tree = KnowledgeModel.getArticleTree();
    res.json({
      success: true,
      count: tree.length,
      tree
    });
  } catch (error) {
    console.error('Error fetching article tree:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch article tree'
    });
  }
});

/**
 * GET /api/knowledge/articles/:id
 * Get article by ID with full details
 */
router.get('/articles/:id', (req, res) => {
  try {
    const articleId = parseInt(req.params.id);
    const article = KnowledgeModel.getArticleById(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        error: 'Article not found'
      });
    }

    // Get breadcrumbs for navigation
    const breadcrumbs = KnowledgeModel.getArticleBreadcrumbs(articleId);

    // Get child articles
    const children = KnowledgeModel.getChildArticles(articleId);

    res.json({
      success: true,
      article,
      breadcrumbs,
      children
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch article'
    });
  }
});

/**
 * GET /api/knowledge/articles/:id/breadcrumbs
 * Get article breadcrumbs (navigation path)
 */
router.get('/articles/:id/breadcrumbs', (req, res) => {
  try {
    const articleId = parseInt(req.params.id);
    const breadcrumbs = KnowledgeModel.getArticleBreadcrumbs(articleId);
    res.json({
      success: true,
      breadcrumbs
    });
  } catch (error) {
    console.error('Error fetching breadcrumbs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch breadcrumbs'
    });
  }
});

/**
 * GET /api/knowledge/articles/:id/children
 * Get child articles of a parent
 */
router.get('/articles/:id/children', (req, res) => {
  try {
    const parentId = parseInt(req.params.id);
    const children = KnowledgeModel.getChildArticles(parentId);
    res.json({
      success: true,
      count: children.length,
      children
    });
  } catch (error) {
    console.error('Error fetching child articles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch child articles'
    });
  }
});

/**
 * GET /api/knowledge/root
 * Get root-level articles
 */
router.get('/root', (req, res) => {
  try {
    const articles = KnowledgeModel.getRootArticles();
    res.json({
      success: true,
      count: articles.length,
      articles
    });
  } catch (error) {
    console.error('Error fetching root articles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch root articles'
    });
  }
});

/**
 * GET /api/knowledge/search
 * Search articles by keyword
 */
router.get('/search', (req, res) => {
  try {
    const query = req.query.q || '';

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters'
      });
    }

    const results = KnowledgeModel.searchArticles(query);
    res.json({
      success: true,
      query,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Error searching articles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search articles'
    });
  }
});

/**
 * GET /api/knowledge/recent
 * Get recently edited articles
 */
router.get('/recent', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const articles = KnowledgeModel.getRecentArticles(limit);
    res.json({
      success: true,
      count: articles.length,
      articles
    });
  } catch (error) {
    console.error('Error fetching recent articles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recent articles'
    });
  }
});

/**
 * GET /api/knowledge/stats
 * Get knowledge base statistics
 */
router.get('/stats', (req, res) => {
  try {
    const stats = KnowledgeModel.getStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stats'
    });
  }
});

export default router;
