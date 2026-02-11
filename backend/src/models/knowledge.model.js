/**
 * Knowledge Base Model
 * Handles queries for knowledge articles (wiki-like system)
 */

import db from '../database/db.js';

export const KnowledgeModel = {
  /**
   * Get all articles with hierarchy info
   */
  getAllArticles() {
    const sql = `
      SELECT
        id,
        name,
        parent_id,
        is_locked,
        stage_id,
        last_edited_datetime,
        active,
        (SELECT COUNT(*) FROM knowledge_article WHERE parent_id = ka.id) as child_count,
        LENGTH(body) as content_length
      FROM knowledge_article ka
      WHERE active = 1
        AND NOT (name = 'Article' AND (body IS NULL OR LENGTH(body) = 0))
      ORDER BY parent_id NULLS FIRST, name
    `;
    return db.get().prepare(sql).all();
  },

  /**
   * Get article tree structure (hierarchical)
   */
  getArticleTree() {
    const articles = this.getAllArticles();

    // Build tree structure
    const articleMap = {};
    const rootArticles = [];

    // First pass: create map
    articles.forEach(article => {
      articleMap[article.id] = {
        ...article,
        children: []
      };
    });

    // Second pass: build hierarchy
    articles.forEach(article => {
      if (article.parent_id === null) {
        rootArticles.push(articleMap[article.id]);
      } else if (articleMap[article.parent_id]) {
        articleMap[article.parent_id].children.push(articleMap[article.id]);
      }
    });

    return rootArticles;
  },

  /**
   * Get article by ID with full details
   */
  getArticleById(id) {
    const sql = `
      SELECT
        ka.id,
        ka.name,
        ka.body,
        ka.parent_id,
        ka.is_locked,
        ka.stage_id,
        ka.last_edited_by,
        ka.last_edited_datetime,
        ka.active,
        parent.name as parent_name,
        (SELECT COUNT(*) FROM knowledge_article WHERE parent_id = ka.id) as child_count,
        (SELECT COUNT(*) FROM knowledge_article_favorite WHERE article_id = ka.id) as favorite_count
      FROM knowledge_article ka
      LEFT JOIN knowledge_article parent ON ka.parent_id = parent.id
      WHERE ka.id = ? AND ka.active = 1
    `;
    return db.get().prepare(sql).get(id);
  },

  /**
   * Get article breadcrumbs (navigation path)
   */
  getArticleBreadcrumbs(id) {
    const breadcrumbs = [];
    let currentId = id;

    while (currentId) {
      const article = db.get().prepare('SELECT id, name, parent_id FROM knowledge_article WHERE id = ?').get(currentId);
      if (!article) break;

      breadcrumbs.unshift({
        id: article.id,
        name: article.name
      });

      currentId = article.parent_id;
    }

    return breadcrumbs;
  },

  /**
   * Get child articles of a parent
   */
  getChildArticles(parentId) {
    const sql = `
      SELECT
        id,
        name,
        parent_id,
        last_edited_datetime,
        (SELECT COUNT(*) FROM knowledge_article WHERE parent_id = ka.id) as child_count,
        LENGTH(body) as content_length
      FROM knowledge_article ka
      WHERE parent_id = ? AND active = 1
      ORDER BY name
    `;
    return db.get().prepare(sql).all(parentId);
  },

  /**
   * Get root-level articles (no parent)
   */
  getRootArticles() {
    const sql = `
      SELECT
        id,
        name,
        parent_id,
        last_edited_datetime,
        (SELECT COUNT(*) FROM knowledge_article WHERE parent_id = ka.id) as child_count,
        LENGTH(body) as content_length
      FROM knowledge_article ka
      WHERE parent_id IS NULL AND active = 1
      ORDER BY name
    `;
    return db.get().prepare(sql).all();
  },

  /**
   * Search articles by keyword
   */
  searchArticles(query) {
    const sql = `
      SELECT
        id,
        name,
        parent_id,
        last_edited_datetime,
        LENGTH(body) as content_length,
        substr(body, 1, 200) as preview
      FROM knowledge_article
      WHERE active = 1
        AND (
          name LIKE ?
          OR body LIKE ?
        )
      ORDER BY
        CASE WHEN name LIKE ? THEN 1 ELSE 2 END,
        name
      LIMIT 50
    `;
    const searchTerm = `%${query}%`;
    return db.get().prepare(sql).all(searchTerm, searchTerm, searchTerm);
  },

  /**
   * Get article favorites for a user
   */
  getArticleFavorites(userId) {
    const sql = `
      SELECT
        ka.id,
        ka.name,
        ka.parent_id,
        kaf.user_id
      FROM knowledge_article_favorite kaf
      JOIN knowledge_article ka ON kaf.article_id = ka.id
      WHERE kaf.user_id = ? AND ka.active = 1
      ORDER BY ka.name
    `;
    return db.get().prepare(sql).all(userId);
  },

  /**
   * Get recent articles (by last edit)
   */
  getRecentArticles(limit = 10) {
    const sql = `
      SELECT
        id,
        name,
        parent_id,
        last_edited_datetime,
        (SELECT COUNT(*) FROM knowledge_article WHERE parent_id = ka.id) as child_count
      FROM knowledge_article ka
      WHERE active = 1 AND last_edited_datetime IS NOT NULL
      ORDER BY last_edited_datetime DESC
      LIMIT ?
    `;
    return db.get().prepare(sql).all(limit);
  },

  /**
   * Get article statistics
   */
  getStats() {
    const sql = `
      SELECT
        COUNT(*) as total_articles,
        COUNT(CASE WHEN parent_id IS NULL THEN 1 END) as root_articles,
        COUNT(CASE WHEN is_locked = 1 THEN 1 END) as locked_articles,
        SUM(LENGTH(body)) as total_content_size,
        AVG(LENGTH(body)) as avg_content_size
      FROM knowledge_article
      WHERE active = 1
    `;
    return db.get().prepare(sql).get();
  }
};

export default KnowledgeModel;
