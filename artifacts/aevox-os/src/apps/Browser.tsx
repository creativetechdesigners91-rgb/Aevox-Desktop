import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, ExternalLink, ShieldAlert } from 'lucide-react';

// Homepage and search engine chosen specifically because they allow being
// embedded in a third-party iframe (no X-Frame-Options / frame-ancestors
// restriction). Most modern sites (Google, most banks, many news sites)
// block framing entirely for security reasons — that's a restriction those
// sites impose on ALL embedders, not something fixable from our side. The
// "open in new tab" button is the real escape hatch for those.
const HOME_URL = 'https://en.wikipedia.org/wiki/Special:Random';
const SEARCH_URL = (q: string) => `https://old-search.marginalia.nu/search?query=${encodeURIComponent(q)}`;

export const BrowserApp = () => {
  const [url, setUrl] = useState(HOME_URL);
  const [inputUrl, setInputUrl] = useState('');
  const [history, setHistory] = useState<string[]>([HOME_URL]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [loadedAt, setLoadedAt] = useState(Date.now());
  const [showBlockedNotice, setShowBlockedNotice] = useState(false);

  useEffect(() => {
    setShowBlockedNotice(false);
    const timer = setTimeout(() => setShowBlockedNotice(true), 4000);
    return () => clearTimeout(timer);
  }, [loadedAt]);

  const navigate = (newUrl: string) => {
    let finalUrl = newUrl;
    if (!newUrl.startsWith('http://') && !newUrl.startsWith('https://')) {
      finalUrl = SEARCH_URL(newUrl);
    }
    
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(finalUrl);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setUrl(finalUrl);
    setInputUrl('');
    setLoadedAt(Date.now());
  };

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setUrl(history[historyIndex - 1]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setUrl(history[historyIndex + 1]);
    }
  };

  const reload = () => {
    const iframe = document.getElementById('browser-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center gap-2 p-2 border-b border-border bg-muted/50">
        <button onClick={goBack} disabled={historyIndex === 0} className="p-1.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-md disabled:opacity-50">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button onClick={goForward} disabled={historyIndex === history.length - 1} className="p-1.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-md disabled:opacity-50">
          <ArrowRight className="w-4 h-4" />
        </button>
        <button onClick={reload} className="p-1.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-md">
          <RotateCcw className="w-4 h-4" />
        </button>
        
        <form 
          className="flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (inputUrl.trim()) navigate(inputUrl);
          }}
        >
          <input
            type="text"
            className="w-full px-4 py-1.5 text-sm bg-background border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="Search or enter website name"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
          />
        </form>

        <a 
          href={url} 
          target="_blank" 
          rel="noreferrer"
          className="p-1.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-md flex items-center gap-1 text-sm text-primary"
          title="Open in new tab"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
      
      <div className="flex-1 bg-white relative">
        <iframe
          id="browser-iframe"
          src={url}
          className="absolute inset-0 w-full h-full border-none bg-white"
          sandbox="allow-same-origin allow-scripts allow-forms"
          title="Browser"
        />
      </div>
    </div>
  );
};
