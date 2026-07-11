import { useState, useEffect } from 'react';
import { Command, Wifi, BatteryMedium, Search } from 'lucide-react';
import { useWindowContext } from '@/contexts/WindowContext';
import { appsConfig } from '@/apps';

export const MenuBar = () => {
  const [time, setTime] = useState(new Date());
  const { activeWindowId, windows } = useWindowContext();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).replace(/,/g, '');
  };

  const activeWindow = windows.find(w => w.id === activeWindowId);
  const activeAppName = activeWindow ? appsConfig[activeWindow.appId].name : 'Aevox';

  return (
    <div className="h-6 w-full glass-menu flex items-center justify-between px-4 text-xs font-medium z-50 select-none">
      <div className="flex items-center gap-4 h-full">
        <div className="flex items-center gap-1 cursor-pointer hover:bg-white/10 px-2 rounded h-full transition-colors">
          <Command className="w-3.5 h-3.5" />
        </div>
        <div className="font-bold cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">
          {activeAppName}
        </div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">File</div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">Edit</div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">View</div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">Go</div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">Window</div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">Help</div>
      </div>

      <div className="flex items-center gap-4 h-full">
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">
          <Wifi className="w-3.5 h-3.5" />
        </div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">
          <BatteryMedium className="w-3.5 h-3.5" />
        </div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">
          <Search className="w-3.5 h-3.5" />
        </div>
        <div className="cursor-pointer hover:bg-white/10 px-2 rounded h-full flex items-center transition-colors">
          {formatTime(time)}
        </div>
      </div>
    </div>
  );
};
