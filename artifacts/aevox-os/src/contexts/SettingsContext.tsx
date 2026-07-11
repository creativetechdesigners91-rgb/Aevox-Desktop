import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useGetSettings } from '@workspace/api-client-react';

interface SettingsContextType {
  wallpaper: string;
  theme: 'light' | 'dark';
  accentColor: string;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const { data: settings } = useGetSettings({ query: { queryKey: ['settings'] } });

  const currentSettings: SettingsContextType = {
    wallpaper: settings?.wallpaper || 'catalina',
    theme: settings?.theme || 'light',
    accentColor: settings?.accentColor || '#007AFF',
  };

  useEffect(() => {
    const root = document.documentElement;
    if (currentSettings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (currentSettings.accentColor) {
      // In a real app we might generate HSL from hex to set --primary
      // For now, we'll just set it to a CSS variable and rely on tailwind or custom classes
      root.style.setProperty('--user-accent', currentSettings.accentColor);
    }
  }, [currentSettings.theme, currentSettings.accentColor]);

  return (
    <SettingsContext.Provider value={currentSettings}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettingsContext = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettingsContext must be used within SettingsProvider');
  return ctx;
};
