import { useState, useRef } from 'react';
import { Search, Play, Pause, Radio, Volume2, Globe } from 'lucide-react';
import { useSearchRadioStations, getSearchRadioStationsQueryKey } from '@workspace/api-client-react';

export const MusicApp = () => {
  const [query, setQuery] = useState('jazz');
  const [searchVal, setSearchVal] = useState('jazz');
  
  const { data: stations = [], isLoading } = useSearchRadioStations(
    { query },
    { query: { enabled: !!query, queryKey: getSearchRadioStationsQueryKey({ query }) } }
  );

  const [activeStation, setActiveStation] = useState<any | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      setQuery(searchVal.trim());
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.error("Playback failed", e));
    }
    setIsPlaying(!isPlaying);
  };

  const playStation = (station: any) => {
    setActiveStation(station);
    setIsPlaying(true);
    if (audioRef.current) {
      audioRef.current.src = station.url;
      audioRef.current.play().catch(e => {
        console.error("Playback failed", e);
        setIsPlaying(false);
      });
    }
  };

  return (
    <div className="h-full flex flex-col bg-background text-foreground">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold text-lg">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center text-white shadow-md">
            <Radio className="w-4 h-4" />
          </div>
          Radio
        </div>
        
        <form onSubmit={handleSearch} className="relative w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search stations, genres..."
            className="w-full pl-9 pr-4 py-2 bg-muted border border-transparent focus:bg-background focus:border-primary rounded-full text-sm outline-none transition-all"
          />
        </form>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-background to-muted/20">
        <h2 className="text-2xl font-bold tracking-tight mb-6">Results for "{query}"</h2>
        
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : stations.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">
            No stations found. Try another genre like 'lofi', 'classical', or 'news'.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stations.map((station) => (
              <div 
                key={station.id}
                className={`group p-4 rounded-xl border flex items-center gap-4 cursor-pointer transition-all hover:shadow-md
                  ${activeStation?.id === station.id 
                    ? 'bg-primary/5 border-primary/30 shadow-sm' 
                    : 'bg-card border-border hover:border-primary/30'}`}
                onClick={() => playStation(station)}
              >
                <div className="relative w-14 h-14 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                  {station.favicon ? (
                    <img src={station.favicon} alt={station.name} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  ) : null}
                  <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${activeStation?.id === station.id && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    {activeStation?.id === station.id && isPlaying ? (
                      <div className="flex gap-1 items-center">
                        <div className="w-1 h-3 bg-white animate-pulse"></div>
                        <div className="w-1 h-4 bg-white animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-1 h-2 bg-white animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    ) : (
                      <Play className="w-6 h-6 text-white fill-current" />
                    )}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{station.name}</h3>
                  <div className="flex flex-col gap-0.5 mt-1">
                    <span className="text-xs text-muted-foreground truncate">{station.tags?.replace(/,/g, ', ') || 'Various'}</span>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1 uppercase tracking-wider">
                      <Globe className="w-3 h-3" /> {station.country || 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Player Bar */}
      <div className="h-20 border-t border-border bg-card/80 backdrop-blur-xl flex items-center px-6 gap-6 relative z-10">
        <audio 
          ref={audioRef} 
          onPlay={() => setIsPlaying(true)} 
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => setIsPlaying(false)}
        />
        
        {activeStation ? (
          <>
            <div className="flex items-center gap-3 w-1/4 min-w-0">
              <div className="w-12 h-12 rounded bg-muted flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                {activeStation.favicon ? (
                   <img src={activeStation.favicon} alt="" className="w-full h-full object-cover" />
                ) : <Radio className="w-5 h-5 text-muted-foreground" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm truncate">{activeStation.name}</div>
                <div className="text-xs text-muted-foreground truncate">Live Radio</div>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-2">
              <div className="flex items-center gap-4">
                <button 
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md"
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                </button>
              </div>
              <div className="flex items-center gap-2 w-full max-w-md">
                <span className="text-xs tabular-nums opacity-50">Live</span>
                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                  {isPlaying && <div className="h-full bg-primary animate-[pulse_2s_ease-in-out_infinite] w-full" />}
                </div>
              </div>
            </div>

            <div className="w-1/4 flex items-center justify-end gap-2">
              <Volume2 className="w-4 h-4 text-muted-foreground" />
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                defaultValue="1"
                onChange={(e) => {
                  if (audioRef.current) audioRef.current.volume = parseFloat(e.target.value);
                }}
                className="w-24 h-1.5 accent-primary bg-muted rounded-full appearance-none cursor-pointer"
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            Select a station to start listening
          </div>
        )}
      </div>
    </div>
  );
};
