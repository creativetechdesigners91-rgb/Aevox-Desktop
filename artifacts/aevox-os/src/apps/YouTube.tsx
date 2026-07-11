import { useState } from 'react';
import { useGetYoutubeOembed } from '@workspace/api-client-react';
import { Search, Play } from 'lucide-react';

// Curated for reliable playback: many official/label music videos restrict
// embedding to approved domains and show "Video unavailable" when framed
// from a third-party site (works fine on youtube.com itself, but not here).
// These are all openly embeddable everywhere.
const POPULAR_VIDEOS = [
  'jNQXAC9IVRw', // Me at the zoo (first YouTube video ever)
  'aqz-KE-bpKQ', // Big Buck Bunny (Blender Foundation)
  'eRsGyueVLvQ', // Sintel trailer (Blender Foundation)
  'R6MlUcmOul8', // Tears of Steel (Blender Foundation)
  'iCvmsMzlF7o', // Brené Brown — The Power of Vulnerability (TED)
  '_OBlgSz8sSM', // Charlie bit my finger — again!
];

const YoutubeCard = ({ videoId, onClick }: { videoId: string, onClick: (id: string) => void }) => {
  const { data, isLoading } = useGetYoutubeOembed({
    url: `https://www.youtube.com/watch?v=${videoId}`,
  });

  if (isLoading) {
    return <div className="aspect-video bg-muted animate-pulse rounded-xl"></div>;
  }

  if (!data) return null;

  return (
    <div 
      className="group cursor-pointer flex flex-col gap-2"
      onClick={() => onClick(videoId)}
    >
      <div className="relative aspect-video rounded-xl overflow-hidden border border-border bg-black">
        <img 
          src={data.thumbnailUrl} 
          alt={data.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center pl-1 text-white shadow-lg">
            <Play className="w-6 h-6 fill-current" />
          </div>
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-sm line-clamp-2 leading-tight">{data.title}</h3>
        <p className="text-xs text-muted-foreground mt-1">{data.authorName}</p>
      </div>
    </div>
  );
};

export const YoutubeApp = () => {
  const [inputUrl, setInputUrl] = useState('');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(POPULAR_VIDEOS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;

    // Extract video ID from URL
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = inputUrl.match(regExp);

    if (match && match[2].length === 11) {
      setActiveVideoId(match[2]);
    } else {
      // Just assume it's an ID if it's 11 chars
      if (inputUrl.trim().length === 11) {
        setActiveVideoId(inputUrl.trim());
      }
    }
    
    setInputUrl('');
  };

  return (
    <div className="h-full flex flex-col bg-background text-foreground overflow-hidden">
      {/* Navbar */}
      <div className="flex items-center gap-4 p-3 border-b border-border bg-card">
        <div className="flex items-center gap-1 font-bold text-lg tracking-tight">
          <div className="bg-red-600 rounded-lg p-1">
            <Play className="w-4 h-4 text-white fill-current" />
          </div>
          YouTube
        </div>
        
        <form onSubmit={handleSubmit} className="flex-1 max-w-xl mx-auto relative">
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="Search or paste YouTube URL / ID..."
            className="w-full bg-muted/50 border border-border rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          />
          <button type="submit" className="absolute right-2 top-1.5 p-1 text-muted-foreground hover:text-foreground">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Player Area */}
        {activeVideoId && (
          <div className="w-full bg-black">
            <div className="max-w-6xl mx-auto w-full">
              <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                  title="YouTube video player"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-none"
                ></iframe>
              </div>
            </div>
          </div>
        )}

        {/* Shelf */}
        <div className="p-6">
          <h2 className="text-xl font-bold mb-4">Recommended</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 gap-y-8">
            {POPULAR_VIDEOS.map(id => (
              <YoutubeCard key={id} videoId={id} onClick={setActiveVideoId} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
