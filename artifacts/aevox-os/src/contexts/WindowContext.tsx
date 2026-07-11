import React, { createContext, useContext, useState, ReactNode } from 'react';
import { appsConfig } from '@/apps';

export type AppId = keyof typeof appsConfig;

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  minimized: boolean;
  maximized: boolean;
  zIndex: number;
  width: number | string;
  height: number | string;
  x: number;
  y: number;
  props?: any;
}

interface WindowContextType {
  windows: WindowState[];
  activeWindowId: string | null;
  openWindow: (appId: AppId, props?: any) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindow: (id: string, updates: Partial<WindowState>) => void;
}

const WindowContext = createContext<WindowContextType | null>(null);

export const WindowProvider = ({ children }: { children: ReactNode }) => {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [nextZ, setNextZ] = useState(10);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);

  const focusWindow = (id: string) => {
    setNextZ((z) => z + 1);
    setWindows((ws) =>
      ws.map((w) => (w.id === id ? { ...w, zIndex: nextZ, minimized: false } : w))
    );
    setActiveWindowId(id);
  };

  const openWindow = (appId: AppId, props?: any) => {
    const existing = windows.find((w) => w.appId === appId);
    if (existing) {
      focusWindow(existing.id);
      return;
    }
    
    const config = appsConfig[appId];
    const id = Math.random().toString(36).substring(7);
    const newWindow: WindowState = {
      id,
      appId,
      title: config.name,
      minimized: false,
      maximized: false,
      zIndex: nextZ,
      width: config.defaultWidth || 800,
      height: config.defaultHeight || 600,
      x: 100 + windows.length * 30,
      y: 100 + windows.length * 30,
      props,
    };
    
    setNextZ((z) => z + 1);
    setWindows((ws) => [...ws, newWindow]);
    setActiveWindowId(id);
  };

  const closeWindow = (id: string) => {
    setWindows((ws) => ws.filter((w) => w.id !== id));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const minimizeWindow = (id: string) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const maximizeWindow = (id: string) => {
    setWindows((ws) =>
      ws.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w))
    );
    focusWindow(id);
  };

  const updateWindow = (id: string, updates: Partial<WindowState>) => {
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  };

  return (
    <WindowContext.Provider
      value={{
        windows,
        activeWindowId,
        openWindow,
        closeWindow,
        minimizeWindow,
        maximizeWindow,
        focusWindow,
        updateWindow,
      }}
    >
      {children}
    </WindowContext.Provider>
  );
};

export const useWindowContext = () => {
  const ctx = useContext(WindowContext);
  if (!ctx) throw new Error('useWindowContext must be used within WindowProvider');
  return ctx;
};
