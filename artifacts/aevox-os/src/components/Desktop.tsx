import { useEffect } from 'react';
import { useSettingsContext } from '@/contexts/SettingsContext';
import { useWindowContext } from '@/contexts/WindowContext';
import { getWallpaperCss } from '@/utils/wallpapers';
import { MenuBar } from './MenuBar';
import { Dock } from './Dock';
import { Window } from './Window';

export const Desktop = () => {
  const { wallpaper } = useSettingsContext();
  const { windows, openWindow } = useWindowContext();

  useEffect(() => {
    const debugApp = new URLSearchParams(window.location.search).get('debugOpen');
    if (debugApp) openWindow(debugApp as any);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div 
      className="fixed inset-0 w-screen h-screen overflow-hidden flex flex-col"
      style={{ background: getWallpaperCss(wallpaper) }}
    >
      <MenuBar />
      
      <main className="flex-1 relative w-full h-full">
        {windows.map(window => (
          <Window key={window.id} win={window} />
        ))}
      </main>

      <Dock />
    </div>
  );
};
