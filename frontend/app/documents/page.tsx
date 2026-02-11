'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  FileText, Folder, Tag, File, FileImage, FileVideo,
  FileArchive, FileCode, Link as LinkIcon, Download, ExternalLink, Eye
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const getFileIcon = (mimetype: string | null) => {
  if (!mimetype) return FileText
  if (mimetype.startsWith('image/')) return FileImage
  if (mimetype.startsWith('video/')) return FileVideo
  if (mimetype.includes('zip') || mimetype.includes('archive')) return FileArchive
  if (mimetype.includes('code') || mimetype.includes('text/')) return FileCode
  return FileText
}

const formatFileSize = (bytes: number | null) => {
  if (!bytes) return 'N/A'
  const kb = bytes / 1024
  const mb = kb / 1024
  if (mb >= 1) return `${mb.toFixed(2)} MB`
  if (kb >= 1) return `${kb.toFixed(2)} KB`
  return `${bytes} B`
}

export default function DocumentsPage() {
  const [typeFilter, setTypeFilter] = useState('all')
  const [folderFilter, setFolderFilter] = useState('all')
  const [currentFolderId, setCurrentFolderId] = useState<number | null>(null)
  const [folderPath, setFolderPath] = useState<Array<{id: number, name: string}>>([])

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['documents-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/documents/stats`)
      return res.json()
    }
  })

  const { data: documentsResponse, isLoading: documentsLoading } = useQuery({
    queryKey: ['documents', typeFilter, folderFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '100')
      if (typeFilter !== 'all') params.append('type', typeFilter)
      if (folderFilter !== 'all') params.append('folder_id', folderFilter)

      const res = await fetch(`${API_URL}/api/documents?${params}`)
      return res.json()
    }
  })

  const { data: tagsResponse } = useQuery({
    queryKey: ['document-tags'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/documents/tags`)
      return res.json()
    }
  })

  const { data: foldersResponse } = useQuery({
    queryKey: ['document-folders'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/documents/folders`)
      return res.json()
    }
  })

  const { data: folderTreeResponse } = useQuery({
    queryKey: ['folder-tree', currentFolderId],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (currentFolderId) params.append('parent_id', currentFolderId.toString())
      const res = await fetch(`${API_URL}/api/documents/folders/tree?${params}`)
      return res.json()
    }
  })

  const { data: folderContentsResponse } = useQuery({
    queryKey: ['folder-contents', currentFolderId],
    queryFn: async () => {
      if (!currentFolderId) return null
      const res = await fetch(`${API_URL}/api/documents/folders/${currentFolderId}/contents`)
      return res.json()
    },
    enabled: !!currentFolderId
  })

  const documents = documentsResponse?.data || []
  const tags = tagsResponse?.data || []
  const folders = foldersResponse?.data || []
  const folderTree = folderTreeResponse?.data || []
  const folderContents = folderContentsResponse || null

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <FileText className="w-8 h-8 text-[#714B67]" />
          Documents
        </h1>
        <p className="text-gray-500 mt-1">Manage and organize files and documents</p>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Documents</p>
                  <p className="text-2xl font-bold text-[#714B67]">{stats.total_documents}</p>
                </div>
                <FileText className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Files</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.files}</p>
                </div>
                <File className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Folders</p>
                  <p className="text-2xl font-bold text-green-600">{stats.total_folders}</p>
                </div>
                <Folder className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Size</p>
                  <p className="text-2xl font-bold text-[#714B67]">
                    {formatFileSize(stats.total_size)}
                  </p>
                </div>
                <Download className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-64">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="binary">Files</SelectItem>
                <SelectItem value="url">Links</SelectItem>
              </SelectContent>
            </Select>
            <Select value={folderFilter} onValueChange={setFolderFilter}>
              <SelectTrigger className="w-full md:w-64">
                <SelectValue placeholder="Filter by folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Folders</SelectItem>
                {folders.map((folder: any) => (
                  <SelectItem key={folder.id} value={folder.id.toString()}>
                    {folder.name} ({folder.document_count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Breadcrumb Navigation */}
      {folderPath.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm">
              <button
                onClick={() => {
                  setCurrentFolderId(null)
                  setFolderPath([])
                }}
                className="text-[#714B67] hover:underline"
              >
                Root
              </button>
              {folderPath.map((folder, index) => (
                <div key={folder.id} className="flex items-center gap-2">
                  <span className="text-gray-400">/</span>
                  <button
                    onClick={() => {
                      setCurrentFolderId(folder.id)
                      setFolderPath(folderPath.slice(0, index + 1))
                    }}
                    className="text-[#714B67] hover:underline"
                  >
                    {folder.name}
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Folder Browser */}
      {!currentFolderId && folderTree.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Folder className="h-5 w-5" />
              Folders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {folderTree
                .filter((folder: any) => folder.file_count > 0 || folder.subfolder_count > 0)
                .map((folder: any) => (
                  <button
                    key={folder.id}
                    onClick={() => {
                      setCurrentFolderId(folder.id)
                      setFolderPath([{ id: folder.id, name: folder.name }])
                    }}
                    className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:bg-gray-50 hover:border-[#714B67] transition-colors"
                  >
                    <Folder className="h-12 w-12 text-[#714B67]" />
                    <div className="text-center">
                      <p className="font-medium text-sm">{folder.name}</p>
                      <p className="text-xs text-gray-500">
                        {folder.file_count} files
                        {folder.subfolder_count > 0 && `, ${folder.subfolder_count} folders`}
                      </p>
                    </div>
                  </button>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Folder Contents */}
      {currentFolderId && folderContents && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Folder className="h-5 w-5" />
              Folder Contents
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Subfolders */}
            {folderContents.subfolders && folderContents.subfolders.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Subfolders</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {folderContents.subfolders
                    .filter((folder: any) => folder.file_count > 0 || folder.subfolder_count > 0)
                    .map((folder: any) => (
                      <button
                        key={folder.id}
                        onClick={() => {
                          setCurrentFolderId(folder.id)
                          setFolderPath([...folderPath, { id: folder.id, name: folder.name }])
                        }}
                        className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:bg-gray-50 hover:border-[#714B67] transition-colors"
                      >
                        <Folder className="h-12 w-12 text-[#714B67]" />
                        <div className="text-center">
                          <p className="font-medium text-sm">{folder.name}</p>
                          <p className="text-xs text-gray-500">
                            {folder.file_count} files
                            {folder.subfolder_count > 0 && `, ${folder.subfolder_count} folders`}
                          </p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Files in current folder */}
            {folderContents.files && folderContents.files.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Files</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr className="text-left text-sm text-gray-500">
                        <th className="pb-3 font-medium">Name</th>
                        <th className="pb-3 font-medium">Type</th>
                        <th className="pb-3 font-medium">Size</th>
                        <th className="pb-3 font-medium">Date</th>
                        <th className="pb-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {folderContents.files.map((doc: any) => {
                        const FileIconComponent = getFileIcon(doc.mimetype)
                        return (
                          <tr key={doc.id} className="border-b last:border-0 hover:bg-gray-50">
                            <td className="py-3">
                              <div className="flex items-center gap-3">
                                {doc.type === 'url' ? (
                                  <LinkIcon className="h-5 w-5 text-blue-500 flex-shrink-0" />
                                ) : (
                                  <FileIconComponent className="h-5 w-5 text-[#714B67] flex-shrink-0" />
                                )}
                                <div>
                                  <p className="font-medium text-gray-900">{doc.name || 'Untitled'}</p>
                                  {doc.mimetype && (
                                    <p className="text-xs text-gray-500">{doc.mimetype}</p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-3">
                              <Badge variant="outline" className="capitalize">
                                {doc.type}
                              </Badge>
                            </td>
                            <td className="py-3">
                              <span className="text-sm text-gray-600">
                                {formatFileSize(doc.file_size)}
                              </span>
                            </td>
                            <td className="py-3">
                              <span className="text-sm text-gray-500">
                                {doc.create_date && format(new Date(doc.create_date), 'MMM d, yyyy')}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="flex gap-2">
                                {doc.type === 'url' && doc.url ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => window.open(doc.url, '_blank')}
                                    className="flex items-center gap-1"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                    Open Link
                                  </Button>
                                ) : doc.type === 'binary' ? (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => window.open(`${API_URL}/api/documents/${doc.id}/download`, '_blank')}
                                      className="flex items-center gap-1"
                                    >
                                      <Eye className="h-4 w-4" />
                                      View
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        const link = document.createElement('a');
                                        link.href = `${API_URL}/api/documents/${doc.id}/download`;
                                        link.download = doc.datas_fname || doc.name;
                                        link.click();
                                      }}
                                      className="flex items-center gap-1"
                                    >
                                      <Download className="h-4 w-4" />
                                      Download
                                    </Button>
                                  </>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {(!folderContents.files || folderContents.files.length === 0) &&
             (!folderContents.subfolders || folderContents.subfolders.filter((f: any) => f.file_count > 0 || f.subfolder_count > 0).length === 0) && (
              <div className="text-center py-12">
                <Folder className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">This folder is empty</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Documents List (only shown when not in folder view) */}
      {!currentFolderId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              All Documents
            </CardTitle>
          </CardHeader>
          <CardContent>
          {documentsLoading ? (
            <div className="space-y-3">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No documents found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr className="text-left text-sm text-gray-500">
                    <th className="pb-3 font-medium">Name</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Owner</th>
                    <th className="pb-3 font-medium">Folder</th>
                    <th className="pb-3 font-medium">Size</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc: any) => {
                    const FileIconComponent = getFileIcon(doc.mimetype)
                    return (
                      <tr key={doc.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            {doc.type === 'url' ? (
                              <LinkIcon className="h-5 w-5 text-blue-500 flex-shrink-0" />
                            ) : (
                              <FileIconComponent className="h-5 w-5 text-[#714B67] flex-shrink-0" />
                            )}
                            <div>
                              <p className="font-medium text-gray-900">{doc.name || 'Untitled'}</p>
                              {doc.mimetype && (
                                <p className="text-xs text-gray-500">{doc.mimetype}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          <Badge variant="outline" className="capitalize">
                            {doc.type}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <span className="text-sm text-gray-700">{doc.owner_id ? `User ${doc.owner_id}` : 'N/A'}</span>
                        </td>
                        <td className="py-3">
                          {doc.folder_name && (
                            <Badge variant="secondary" className="text-xs">
                              <Folder className="h-3 w-3 mr-1" />
                              {doc.folder_name}
                            </Badge>
                          )}
                        </td>
                        <td className="py-3">
                          <span className="text-sm text-gray-600">
                            {formatFileSize(doc.file_size)}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className="text-sm text-gray-500">
                            {doc.create_date && format(new Date(doc.create_date), 'MMM d, yyyy')}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-2">
                            {doc.type === 'url' && doc.url ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => window.open(doc.url, '_blank')}
                                className="flex items-center gap-1"
                              >
                                <ExternalLink className="h-4 w-4" />
                                Open Link
                              </Button>
                            ) : doc.type === 'binary' ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.open(`${API_URL}/api/documents/${doc.id}/download`, '_blank')}
                                  className="flex items-center gap-1"
                                >
                                  <Eye className="h-4 w-4" />
                                  View
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = `${API_URL}/api/documents/${doc.id}/download`;
                                    link.download = doc.datas_fname || doc.name;
                                    link.click();
                                  }}
                                  className="flex items-center gap-1"
                                >
                                  <Download className="h-4 w-4" />
                                  Download
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          </CardContent>
        </Card>
      )}

      {/* Tags */}
      {tags && tags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              Document Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag: any) => (
                <Badge key={tag.id} variant="outline">
                  {tag.name}
                  {tag.document_count > 0 && (
                    <span className="ml-1 text-xs text-gray-500">({tag.document_count})</span>
                  )}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
