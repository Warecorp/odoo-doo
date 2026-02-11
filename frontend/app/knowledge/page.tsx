"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search,
  BookOpen,
  ChevronRight,
  ChevronDown,
  FileText,
  Home,
  Calendar,
  Lock,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

interface Article {
  id: number;
  name: string;
  parent_id: number | null;
  child_count: number;
  content_length: number;
  last_edited_datetime: string | null;
  children?: Article[];
}

interface ArticleDetail {
  id: number;
  name: string;
  body: string;
  parent_id: number | null;
  parent_name: string | null;
  is_locked: number;
  child_count: number;
  favorite_count: number;
  last_edited_datetime: string | null;
}

interface Breadcrumb {
  id: number;
  name: string;
}

// Article Tree Component
function ArticleTreeNode({ article, selectedId, onSelect, level = 0 }: {
  article: Article;
  selectedId: number | null;
  onSelect: (id: number) => void;
  level?: number;
}) {
  const [isExpanded, setIsExpanded] = useState(level < 1); // Auto-expand first level
  const hasChildren = article.child_count > 0;
  const isSelected = article.id === selectedId;

  return (
    <div className="select-none">
      <div
        className={`flex items-center gap-1 py-1.5 px-2 rounded-md cursor-pointer hover:bg-accent transition-colors ${
          isSelected ? "bg-accent font-medium" : ""
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => {
          onSelect(article.id);
          if (hasChildren) {
            setIsExpanded(!isExpanded);
          }
        }}
      >
        {hasChildren ? (
          <button
            className="p-0 h-4 w-4"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        ) : (
          <FileText className="h-4 w-4 text-muted-foreground ml-0.5" />
        )}
        <span className="text-sm flex-1 truncate">{article.name}</span>
        {hasChildren && (
          <Badge variant="secondary" className="text-xs h-5 px-1.5">
            {article.child_count}
          </Badge>
        )}
      </div>
      {hasChildren && isExpanded && article.children && (
        <div>
          {article.children.map((child) => (
            <ArticleTreeNode
              key={child.id}
              article={child}
              selectedId={selectedId}
              onSelect={onSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Article Viewer Component
function ArticleViewer({ articleId }: { articleId: number }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["article", articleId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/knowledge/articles/${articleId}`);
      if (!res.ok) throw new Error("Failed to fetch article");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !data?.article) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Failed to load article</p>
      </div>
    );
  }

  const article: ArticleDetail = data.article;
  const breadcrumbs: Breadcrumb[] = data.breadcrumbs || [];
  const children: Article[] = data.children || [];

  return (
    <div>
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 flex-wrap">
          <Home className="h-4 w-4" />
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id} className="flex items-center gap-2">
              {index > 0 && <ChevronRight className="h-3 w-3" />}
              <span className={index === breadcrumbs.length - 1 ? "font-medium text-foreground" : ""}>
                {crumb.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Article Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between mb-2">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            {article.is_locked === 1 && <Lock className="h-6 w-6 text-amber-500" />}
            {article.name}
          </h1>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {article.last_edited_datetime && (
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Last edited: {new Date(article.last_edited_datetime).toLocaleDateString()}
            </div>
          )}
          {article.child_count > 0 && (
            <Badge variant="secondary">
              {article.child_count} sub-article{article.child_count !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
      </div>

      {/* Article Content */}
      <Card>
        <CardContent className="p-6">
          {!article.body || article.body.trim().length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No content available for this article.</p>
            </div>
          ) : (
            <>
              <style jsx>{`
                .knowledge-content {
                  line-height: 1.7;
                }

                /* Odoo color classes */
                .knowledge-content .text-o-color-1 { color: #714B67; }
                .knowledge-content .text-o-color-2 { color: #875A7B; }
                .knowledge-content .text-o-color-3 { color: #21B799; }
                .knowledge-content .text-o-color-4 { color: #017E84; }
                .knowledge-content .text-o-color-5 { color: #F0AD4E; }

                /* Template blocks */
                .knowledge-content .o_knowledge_behavior_type_template {
                  background: #f8f9fa;
                  border-left: 4px solid #714B67;
                  padding: 1rem;
                  margin: 1.5rem 0;
                  border-radius: 0.5rem;
                }

                .knowledge-content .o_knowledge_template_label {
                  font-size: 0.75rem;
                  font-weight: 600;
                  text-transform: uppercase;
                  color: #714B67;
                  margin-bottom: 0.5rem;
                  letter-spacing: 0.05em;
                }

                .knowledge-content .o_knowledge_content {
                  background: white;
                  padding: 1rem;
                  border-radius: 0.375rem;
                  margin-top: 0.5rem;
                }

                /* TOC and article structure blocks */
                .knowledge-content .o_knowledge_behavior_type_toc,
                .knowledge-content .o_knowledge_behavior_type_articles_structure {
                  background: #f1f5f9;
                  border: 1px solid #e2e8f0;
                  padding: 1rem;
                  margin: 1.5rem 0;
                  border-radius: 0.5rem;
                }

                .knowledge-content .o_knowledge_toc_link,
                .knowledge-content .o_knowledge_articles_structure_link {
                  display: block;
                  padding: 0.25rem 0;
                  color: #475569;
                  text-decoration: none;
                  transition: color 0.2s;
                }

                .knowledge-content .o_knowledge_toc_link:hover,
                .knowledge-content .o_knowledge_articles_structure_link:hover {
                  color: #714B67;
                }

                .knowledge-content .o_knowledge_toc_link_depth_1 { padding-left: 1rem; }
                .knowledge-content .o_knowledge_toc_link_depth_2 { padding-left: 2rem; }
                .knowledge-content .o_knowledge_toc_link_depth_3 { padding-left: 3rem; }

                /* File blocks */
                .knowledge-content .o_knowledge_behavior_type_file {
                  display: inline-flex;
                  align-items: center;
                  gap: 0.5rem;
                  padding: 0.5rem 1rem;
                  background: #f8f9fa;
                  border: 1px solid #dee2e6;
                  border-radius: 0.375rem;
                  margin: 0.5rem 0;
                  text-decoration: none;
                  color: #495057;
                  transition: all 0.2s;
                }

                .knowledge-content .o_knowledge_behavior_type_file:hover {
                  background: #e9ecef;
                  border-color: #714B67;
                }

                /* Clean up excessive breaks */
                .knowledge-content p:empty,
                .knowledge-content p:has(br:only-child) {
                  margin: 0.5rem 0;
                  min-height: 0.5rem;
                }

                /* Font tags (legacy) */
                .knowledge-content font {
                  font-family: inherit;
                }

                /* Horizontal rules */
                .knowledge-content hr {
                  border: none;
                  border-top: 2px solid #e2e8f0;
                  margin: 2rem 0;
                }

                /* Lists */
                .knowledge-content ul, .knowledge-content ol {
                  margin: 1rem 0;
                  padding-left: 1.5rem;
                }

                .knowledge-content li {
                  margin: 0.5rem 0;
                }

                /* Code blocks */
                .knowledge-content pre {
                  background: #1e293b;
                  color: #e2e8f0;
                  padding: 1rem;
                  border-radius: 0.5rem;
                  overflow-x: auto;
                  margin: 1rem 0;
                }

                .knowledge-content code {
                  background: #f1f5f9;
                  padding: 0.125rem 0.375rem;
                  border-radius: 0.25rem;
                  font-size: 0.875em;
                  font-family: 'Courier New', monospace;
                }

                .knowledge-content pre code {
                  background: none;
                  padding: 0;
                }

                /* Blockquotes */
                .knowledge-content blockquote {
                  border-left: 4px solid #714B67;
                  padding-left: 1rem;
                  margin: 1.5rem 0;
                  color: #64748b;
                  font-style: italic;
                }

                /* Images */
                .knowledge-content img {
                  max-width: 100%;
                  height: auto;
                  border-radius: 0.5rem;
                  margin: 1rem 0;
                }
              `}</style>
              <div
                className="knowledge-content prose prose-sm max-w-none
                  prose-headings:text-gray-900
                  prose-h1:text-3xl prose-h1:font-bold prose-h1:mb-4 prose-h1:mt-0
                  prose-h2:text-2xl prose-h2:font-bold prose-h2:mt-8 prose-h2:mb-4
                  prose-h3:text-xl prose-h3:font-semibold prose-h3:mt-6 prose-h3:mb-3
                  prose-p:text-gray-700 prose-p:leading-relaxed
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-gray-900 prose-strong:font-semibold
                  prose-table:border-collapse prose-table:w-full
                  prose-th:border prose-th:border-gray-300 prose-th:bg-gray-100 prose-th:p-2 prose-th:text-left
                  prose-td:border prose-td:border-gray-300 prose-td:p-2
                  prose-ul:list-disc prose-ul:pl-6
                  prose-ol:list-decimal prose-ol:pl-6
                  prose-li:text-gray-700"
                dangerouslySetInnerHTML={{ __html: article.body }}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Child Articles */}
      {children.length > 0 && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Sub-Articles
          </h2>
          <div className="grid gap-3">
            {children.map((child) => (
              <Card key={child.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{child.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {child.child_count > 0 && `${child.child_count} sub-articles • `}
                        {(child.content_length / 1000).toFixed(1)}KB
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Main Page Component
export default function KnowledgePage() {
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // Fetch article tree
  const { data: treeData, isLoading: treeLoading } = useQuery({
    queryKey: ["knowledge-tree"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/knowledge/tree`);
      if (!res.ok) throw new Error("Failed to fetch tree");
      return res.json();
    },
  });

  // Fetch search results
  const { data: searchData, isLoading: searchLoading } = useQuery({
    queryKey: ["knowledge-search", searchQuery],
    queryFn: async () => {
      if (searchQuery.length < 2) return { results: [] };
      const res = await fetch(`${API_URL}/api/knowledge/search?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: searchQuery.length >= 2,
  });

  // Fetch stats
  const { data: statsData } = useQuery({
    queryKey: ["knowledge-stats"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/knowledge/stats`);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });

  const tree: Article[] = treeData?.tree || [];
  const searchResults = searchData?.results || [];
  const stats = statsData?.stats;

  return (
    <div className="flex h-[calc(100vh-80px)]">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 bg-white overflow-y-auto flex-shrink-0">
        <div className="p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-3">
            <BookOpen className="h-5 w-5 text-primary" />
            Knowledge Base
          </h2>
          {stats && (
            <div className="text-xs text-muted-foreground mb-3">
              {stats.total_articles} articles • {(stats.total_content_size / 1024 / 1024).toFixed(1)}MB
            </div>
          )}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearch(e.target.value.length >= 2);
              }}
              className="pl-9"
            />
          </div>
        </div>

        {showSearch && searchQuery.length >= 2 ? (
          <div className="p-4">
            <h3 className="text-sm font-medium mb-2">
              Search Results {searchLoading ? "" : `(${searchResults.length})`}
            </h3>
            {searchLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-1">
                {searchResults.map((result: any) => (
                  <div
                    key={result.id}
                    className="p-2 rounded-md hover:bg-accent cursor-pointer text-sm"
                    onClick={() => {
                      setSelectedArticleId(result.id);
                      setShowSearch(false);
                      setSearchQuery("");
                    }}
                  >
                    <div className="font-medium">{result.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {result.preview?.replace(/<[^>]*>/g, "").substring(0, 60)}...
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No results found</p>
            )}
          </div>
        ) : (
          <div className="p-2">
            {treeLoading ? (
              <div className="space-y-2 p-2">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
              </div>
            ) : (
              tree.map((article) => (
                <ArticleTreeNode
                  key={article.id}
                  article={article}
                  selectedId={selectedArticleId}
                  onSelect={setSelectedArticleId}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <div className="max-w-5xl mx-auto p-8">
          {selectedArticleId ? (
            <ArticleViewer articleId={selectedArticleId} />
          ) : (
            <div className="text-center py-20">
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Welcome to the Knowledge Base
              </h2>
              <p className="text-muted-foreground mb-6">
                Select an article from the sidebar to start reading
              </p>
              {stats && (
                <div className="inline-flex gap-6 text-sm">
                  <div>
                    <div className="text-2xl font-bold text-primary">{stats.total_articles}</div>
                    <div className="text-muted-foreground">Articles</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">{stats.root_articles}</div>
                    <div className="text-muted-foreground">Categories</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">
                      {(stats.avg_content_size / 1000).toFixed(0)}KB
                    </div>
                    <div className="text-muted-foreground">Avg Size</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
