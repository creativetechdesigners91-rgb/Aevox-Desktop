import { useState, useEffect, useRef } from 'react';
import { useListNotes, useCreateNote, useUpdateNote, useDeleteNote, getListNotesQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit3, Search } from 'lucide-react';
import { format } from 'date-fns';

export const NotesApp = () => {
  const { data: notes = [], isLoading } = useListNotes({ query: { queryKey: getListNotesQueryKey() } });
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  const queryClient = useQueryClient();

  const [activeNoteId, setActiveNoteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  const activeNote = notes.find(n => n.id === activeNoteId);
  const saveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeNote) {
      setEditTitle(activeNote.title);
      setEditContent(activeNote.content);
    } else {
      setEditTitle('');
      setEditContent('');
    }
  }, [activeNoteId]); // Only run when selection changes

  const handleCreate = () => {
    createNote.mutate({
      data: { title: 'New Note', content: '', color: '#fef3c7' }
    }, {
      onSuccess: (newNote) => {
        queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
        setActiveNoteId(newNote.id);
      }
    });
  };

  const handleDelete = (id: number) => {
    deleteNote.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
        if (activeNoteId === id) setActiveNoteId(null);
      }
    });
  };

  const handleContentChange = (content: string) => {
    setEditContent(content);
    scheduleSave(editTitle, content);
  };

  const handleTitleChange = (title: string) => {
    setEditTitle(title);
    scheduleSave(title, editContent);
  };

  const scheduleSave = (title: string, content: string) => {
    if (!activeNoteId) return;
    
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = window.setTimeout(() => {
      updateNote.mutate({
        id: activeNoteId,
        data: { title, content }
      }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
        }
      });
    }, 1000);
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-full flex bg-background text-foreground">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-muted/20 flex flex-col">
        <div className="p-3 border-b border-border flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-2.5 top-2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button 
            onClick={handleCreate}
            className="p-1.5 bg-background border border-border hover:bg-muted rounded-md"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoading ? (
            <div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>
          ) : filteredNotes.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">No notes found</div>
          ) : (
            filteredNotes.map(note => (
              <div 
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${activeNoteId === note.id ? 'bg-primary text-primary-foreground' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
              >
                <div className="font-medium truncate text-sm">{note.title || 'Untitled'}</div>
                <div className="text-xs opacity-70 mt-1 flex justify-between">
                  <span>{format(new Date(note.updatedAt), 'MMM d, yyyy')}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col bg-background relative">
        {activeNoteId ? (
          <>
            <div className="px-8 py-6 border-b border-border flex items-center justify-between">
              <input 
                type="text"
                value={editTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="text-2xl font-bold bg-transparent outline-none flex-1 placeholder:text-muted-foreground/50"
                placeholder="Note Title"
              />
              <button 
                onClick={() => handleDelete(activeNoteId)}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10"
                title="Delete note"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
            <textarea
              value={editContent}
              onChange={(e) => handleContentChange(e.target.value)}
              className="flex-1 w-full p-8 bg-transparent outline-none resize-none leading-relaxed text-base placeholder:text-muted-foreground/50"
              placeholder="Start typing..."
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-50">
            <Edit3 className="w-16 h-16 mb-4" />
            <p>Select a note or create a new one</p>
          </div>
        )}
      </div>
    </div>
  );
};
