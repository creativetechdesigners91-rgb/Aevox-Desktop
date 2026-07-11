import { useState, useEffect } from 'react';
import { UploadCloud, Image as ImageIcon, X, Download } from 'lucide-react';

interface Photo {
  id: string;
  dataUrl: string;
  timestamp: number;
}

export const PhotosApp = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Initialize DB
  useEffect(() => {
    const initDB = async () => {
      try {
        const request = indexedDB.open('aevox_photos', 1);
        
        request.onupgradeneeded = (e: any) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('photos')) {
            db.createObjectStore('photos', { keyPath: 'id' });
          }
        };

        request.onsuccess = (e: any) => {
          const db = e.target.result;
          loadPhotos(db);
        };
      } catch (err) {
        console.error("IndexedDB error:", err);
      }
    };
    initDB();
  }, []);

  const loadPhotos = (db: IDBDatabase) => {
    const tx = db.transaction('photos', 'readonly');
    const store = tx.objectStore('photos');
    const request = store.getAll();
    
    request.onsuccess = () => {
      const result = request.result || [];
      result.sort((a, b) => b.timestamp - a.timestamp); // Newest first
      setPhotos(result);
    };
  };

  const savePhoto = async (photo: Photo) => {
    const request = indexedDB.open('aevox_photos', 1);
    request.onsuccess = (e: any) => {
      const db = e.target.result;
      const tx = db.transaction('photos', 'readwrite');
      const store = tx.objectStore('photos');
      store.add(photo);
      
      tx.oncomplete = () => {
        setPhotos(prev => [photo, ...prev]);
      };
    };
  };

  const deletePhoto = (id: string) => {
    const request = indexedDB.open('aevox_photos', 1);
    request.onsuccess = (e: any) => {
      const db = e.target.result;
      const tx = db.transaction('photos', 'readwrite');
      const store = tx.objectStore('photos');
      store.delete(id);
      
      tx.oncomplete = () => {
        setPhotos(prev => prev.filter(p => p.id !== id));
        if (selectedPhoto?.id === id) {
          setSelectedPhoto(null);
        }
      };
    };
  };

  const handleFiles = (files: FileList | File[]) => {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          savePhoto({
            id: Math.random().toString(36).substring(2, 15),
            dataUrl: e.target.result as string,
            timestamp: Date.now()
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div 
      className="h-full flex flex-col bg-background text-foreground"
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border bg-card">
        <div className="flex items-center gap-2 font-semibold">
          <ImageIcon className="w-5 h-5 text-blue-500" />
          Photos
        </div>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer bg-primary text-primary-foreground px-3 py-1.5 rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
            Upload
            <input 
              type="file" 
              multiple 
              accept="image/*" 
              className="hidden" 
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
          </label>
        </div>
      </div>

      {/* Gallery */}
      <div className="flex-1 overflow-y-auto p-4 relative">
        {isDragging && (
          <div className="absolute inset-0 z-50 bg-primary/10 border-2 border-primary border-dashed rounded-lg flex items-center justify-center flex-col gap-4 backdrop-blur-sm m-4">
            <UploadCloud className="w-16 h-16 text-primary" />
            <span className="text-xl font-medium text-primary">Drop photos here</span>
          </div>
        )}

        {photos.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-2">
              <ImageIcon className="w-10 h-10 opacity-50" />
            </div>
            <p className="text-lg font-medium">No Photos</p>
            <p className="text-sm">Drag and drop images here, or click Upload</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1 md:gap-2">
            {photos.map(photo => (
              <div 
                key={photo.id}
                className="aspect-square cursor-pointer overflow-hidden group relative bg-muted"
                onClick={() => setSelectedPhoto(photo)}
              >
                <img 
                  src={photo.dataUrl} 
                  alt="" 
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedPhoto && (
        <div className="absolute inset-0 z-50 bg-black/95 flex flex-col backdrop-blur-xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between p-4 bg-gradient-to-b from-black/50 to-transparent">
            <div className="text-white/80 text-sm">
              {new Date(selectedPhoto.timestamp).toLocaleString()}
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  const a = document.createElement('a');
                  a.href = selectedPhoto.dataUrl;
                  a.download = `photo_${selectedPhoto.timestamp}.jpg`;
                  a.click();
                }}
                className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                title="Download"
              >
                <Download className="w-5 h-5" />
              </button>
              <button 
                onClick={() => deletePhoto(selectedPhoto.id)}
                className="p-2 text-white/70 hover:text-red-500 hover:bg-white/10 rounded-full transition-colors"
                title="Delete"
              >
                <Trash2Icon className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setSelectedPhoto(null)}
                className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden" onClick={() => setSelectedPhoto(null)}>
            <img 
              src={selectedPhoto.dataUrl} 
              alt="" 
              className="max-w-full max-h-full object-contain drop-shadow-2xl rounded-sm"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Internal icon for lightbox
const Trash2Icon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
);
