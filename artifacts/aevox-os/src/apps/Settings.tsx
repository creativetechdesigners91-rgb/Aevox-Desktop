import { useState, useRef, useEffect } from 'react';
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from '@workspace/api-client-react';
import { WALLPAPERS, getWallpaperCss } from '@/utils/wallpapers';
import { useQueryClient } from '@tanstack/react-query';
import { Check } from 'lucide-react';

export const SettingsApp = () => {
  const { data: settings, isLoading } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const updateSettings = useUpdateSettings();
  const queryClient = useQueryClient();

  if (isLoading) {
    return <div className="h-full flex items-center justify-center">Loading settings...</div>;
  }

  const handleUpdate = (updates: any) => {
    if (!settings) return;
    updateSettings.mutate({
      data: updates
    }, {
      onSuccess: (newSettings) => {
        queryClient.setQueryData(getGetSettingsQueryKey(), newSettings);
      }
    });
  };

  const accentColors = [
    { id: '#007AFF', name: 'Blue' },
    { id: '#FF2D55', name: 'Red' },
    { id: '#FF9500', name: 'Orange' },
    { id: '#FFCC00', name: 'Yellow' },
    { id: '#28CD41', name: 'Green' },
    { id: '#AF52DE', name: 'Purple' },
    { id: '#FF2D55', name: 'Pink' },
    { id: '#8E8E93', name: 'Gray' }
  ];

  return (
    <div className="h-full flex bg-background text-foreground">
      <div className="w-48 border-r border-border bg-muted/30 p-2 space-y-1">
        <div className="px-3 py-1.5 text-sm font-medium bg-black/5 dark:bg-white/10 rounded-md">
          Appearance
        </div>
      </div>
      
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-8">
          
          <section>
            <h2 className="text-xl font-semibold mb-4">Appearance</h2>
            <div className="flex gap-4">
              <button 
                onClick={() => handleUpdate({ theme: 'light' })}
                className="flex flex-col items-center gap-2"
              >
                <div className={`w-32 h-20 rounded-xl border-2 flex items-center justify-center bg-gray-100 ${settings?.theme === 'light' ? 'border-primary' : 'border-transparent'}`}>
                  <div className="w-24 h-12 bg-white rounded shadow-sm border border-gray-200 flex flex-col gap-1 p-1">
                    <div className="w-full h-2 bg-gray-200 rounded-sm"></div>
                    <div className="w-1/2 h-2 bg-gray-200 rounded-sm"></div>
                  </div>
                </div>
                <span className="text-sm font-medium">Light</span>
              </button>

              <button 
                onClick={() => handleUpdate({ theme: 'dark' })}
                className="flex flex-col items-center gap-2"
              >
                <div className={`w-32 h-20 rounded-xl border-2 flex items-center justify-center bg-gray-900 ${settings?.theme === 'dark' ? 'border-primary' : 'border-transparent'}`}>
                  <div className="w-24 h-12 bg-black rounded shadow-sm border border-gray-700 flex flex-col gap-1 p-1">
                    <div className="w-full h-2 bg-gray-700 rounded-sm"></div>
                    <div className="w-1/2 h-2 bg-gray-700 rounded-sm"></div>
                  </div>
                </div>
                <span className="text-sm font-medium">Dark</span>
              </button>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Accent Color</h2>
            <div className="flex flex-wrap gap-3">
              {accentColors.map(color => (
                <button
                  key={color.id}
                  onClick={() => handleUpdate({ accentColor: color.id })}
                  className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm border border-black/10 dark:border-white/10"
                  style={{ backgroundColor: color.id }}
                >
                  {settings?.accentColor === color.id && <Check className="w-4 h-4 text-white drop-shadow-md" />}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Wallpaper</h2>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(WALLPAPERS).map(([id, gradient]) => (
                <button
                  key={id}
                  onClick={() => handleUpdate({ wallpaper: id })}
                  className={`relative aspect-video rounded-xl overflow-hidden border-2 transition-all ${settings?.wallpaper === id ? 'border-primary scale-105 shadow-md' : 'border-transparent hover:scale-105'}`}
                  style={{ background: gradient }}
                >
                  <div className="absolute inset-0 flex items-end justify-center pb-2">
                    <span className="text-xs font-medium text-white/90 drop-shadow-md capitalize bg-black/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
                      {id}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};
