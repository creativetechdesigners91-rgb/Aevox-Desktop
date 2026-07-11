import { useState } from 'react';
import { useListFiles, useCreateFile, useUpdateFile, useDeleteFile, getListFilesQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Folder, FileText, ChevronRight, ChevronDown, Plus, Trash2, Edit2, File as FileIcon } from 'lucide-react';

export const FinderApp = () => {
  const { data: files = [], isLoading } = useListFiles({ query: { queryKey: getListFilesQueryKey() } });
  const createFile = useCreateFile();
  const updateFile = useUpdateFile();
  const deleteFile = useDeleteFile();
  const queryClient = useQueryClient();

  const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  
  // File editor state
  const [openFileId, setOpenFileId] = useState<number | null>(null);
  const [fileContent, setFileContent] = useState('');

  const currentNodes = files.filter(f => f.parentId === currentFolderId);
  const pathNodes = [];
  let curr = currentFolderId;
  while (curr) {
    const node = files.find(f => f.id === curr);
    if (node) {
      pathNodes.unshift(node);
      curr = node.parentId;
    } else {
      break;
    }
  }

  const handleCreateNode = (type: 'folder' | 'file') => {
    createFile.mutate({
      data: {
        name: type === 'folder' ? 'New Folder' : 'New File.txt',
        type,
        parentId: currentFolderId,
        content: type === 'file' ? '' : undefined
      }
    }, {
      onSuccess: (node) => {
        queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
        setEditingNodeId(node.id);
        setEditName(node.name);
        setSelectedNodeId(node.id);
      }
    });
  };

  const handleRenameSubmit = () => {
    if (editingNodeId && editName.trim()) {
      updateFile.mutate({
        id: editingNodeId,
        data: { name: editName.trim() }
      }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
          setEditingNodeId(null);
        }
      });
    } else {
      setEditingNodeId(null);
    }
  };

  const handleDelete = () => {
    if (selectedNodeId) {
      deleteFile.mutate({ id: selectedNodeId }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
          setSelectedNodeId(null);
        }
      });
    }
  };

  const handleNodeDoubleClick = (node: any) => {
    if (node.type === 'folder') {
      setCurrentFolderId(node.id);
      setSelectedNodeId(null);
    } else {
      setOpenFileId(node.id);
      setFileContent(node.content || '');
    }
  };

  const handleSaveFile = () => {
    if (openFileId) {
      updateFile.mutate({
        id: openFileId,
        data: { content: fileContent }
      }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
        }
      });
    }
  };

  // If a file is open, show the text editor
  if (openFileId) {
    const file = files.find(f => f.id === openFileId);
    return (
      <div className="h-full flex flex-col bg-background text-foreground">
        <div className="p-3 border-b border-border bg-card flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => { setOpenFileId(null); setFileContent(''); }}
              className="text-muted-foreground hover:text-foreground text-sm font-medium flex items-center gap-1"
            >
              <ChevronLeftIcon /> Back
            </button>
            <span className="font-semibold">{file?.name}</span>
          </div>
          <button 
            onClick={handleSaveFile}
            className="bg-primary text-primary-foreground px-3 py-1.5 rounded text-sm font-medium hover:opacity-90"
          >
            Save
          </button>
        </div>
        <textarea
          value={fileContent}
          onChange={(e) => setFileContent(e.target.value)}
          className="flex-1 w-full p-4 bg-background text-foreground font-mono text-sm outline-none resize-none"
          spellCheck={false}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex bg-background text-foreground">
      {/* Sidebar */}
      <div className="w-48 bg-muted/30 border-r border-border flex flex-col">
        <div className="p-3 font-semibold text-sm opacity-50 uppercase tracking-wider">Locations</div>
        <div className="px-2 space-y-1">
          <button 
            onClick={() => { setCurrentFolderId(null); setSelectedNodeId(null); }}
            className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${currentFolderId === null ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
          >
            <Folder className="w-4 h-4 fill-current opacity-80" />
            Root
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="p-3 border-b border-border bg-card flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                if (currentFolderId) {
                  const curr = files.find(f => f.id === currentFolderId);
                  setCurrentFolderId(curr?.parentId || null);
                  setSelectedNodeId(null);
                }
              }}
              disabled={!currentFolderId}
              className="p-1.5 rounded hover:bg-muted disabled:opacity-30"
            >
              <ChevronLeftIcon />
            </button>
            <button className="p-1.5 rounded hover:bg-muted disabled:opacity-30" disabled>
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Breadcrumbs */}
            <div className="ml-4 flex items-center gap-1 text-sm font-medium">
              <span className="cursor-pointer hover:underline" onClick={() => setCurrentFolderId(null)}>Root</span>
              {pathNodes.map(node => (
                <span key={node.id} className="flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 opacity-50" />
                  <span className="cursor-pointer hover:underline" onClick={() => setCurrentFolderId(node.id)}>
                    {node.name}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => handleCreateNode('folder')} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="New Folder">
              <Folder className="w-4 h-4" />
            </button>
            <button onClick={() => handleCreateNode('file')} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="New File">
              <FileIcon className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-border mx-1" />
            <button 
              onClick={handleDelete} 
              disabled={!selectedNodeId}
              className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition-colors disabled:opacity-30" 
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* File Grid */}
        <div className="flex-1 p-4 overflow-y-auto" onClick={() => setSelectedNodeId(null)}>
          {isLoading ? (
            <div className="text-muted-foreground text-sm">Loading...</div>
          ) : currentNodes.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              Empty folder
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {currentNodes.sort((a, b) => {
                if (a.type === b.type) return a.name.localeCompare(b.name);
                return a.type === 'folder' ? -1 : 1;
              }).map(node => (
                <div 
                  key={node.id}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(node.id); }}
                  onDoubleClick={(e) => { e.stopPropagation(); handleNodeDoubleClick(node); }}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg cursor-default border border-transparent transition-colors ${selectedNodeId === node.id ? 'bg-primary/20 border-primary/30' : 'hover:bg-muted/50'}`}
                >
                  {node.type === 'folder' ? (
                    <Folder className="w-12 h-12 text-blue-500 fill-current opacity-80" />
                  ) : (
                    <FileText className="w-12 h-12 text-gray-500 bg-white dark:bg-zinc-800 rounded p-1 shadow-sm border border-gray-200 dark:border-zinc-700" />
                  )}
                  
                  {editingNodeId === node.id ? (
                    <input
                      autoFocus
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={handleRenameSubmit}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRenameSubmit();
                        if (e.key === 'Escape') setEditingNodeId(null);
                      }}
                      className="w-full text-xs text-center border-none bg-background text-foreground ring-1 ring-primary rounded px-1 selection:bg-primary/30"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span 
                      className={`text-xs text-center line-clamp-2 w-full px-1 rounded ${selectedNodeId === node.id ? 'bg-primary text-primary-foreground' : ''}`}
                      onDoubleClick={(e) => {
                        if (selectedNodeId === node.id) {
                          e.stopPropagation();
                          setEditingNodeId(node.id);
                          setEditName(node.name);
                        }
                      }}
                    >
                      {node.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
);
