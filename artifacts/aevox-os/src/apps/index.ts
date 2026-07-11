import { Folder, FileText, Calculator, Globe, Youtube, Image as ImageIcon, Settings, TerminalSquare, Music, Calendar, CloudSun } from 'lucide-react';
import { CalculatorApp } from './Calculator';
import { BrowserApp } from './Browser';
// Placeholder for others until implemented
import { FinderApp } from './Finder';
import { NotesApp } from './Notes';
import { YoutubeApp } from './YouTube';
import { PhotosApp } from './Photos';
import { SettingsApp } from './Settings';
import { TerminalApp } from './Terminal';
import { MusicApp } from './Music';
import { CalendarApp } from './Calendar';
import { WeatherApp } from './Weather';

export const appsConfig = {
  finder: { name: 'Finder', icon: Folder, component: FinderApp, defaultWidth: 800, defaultHeight: 500 },
  notes: { name: 'Notes', icon: FileText, component: NotesApp, defaultWidth: 700, defaultHeight: 500 },
  calculator: { name: 'Calculator', icon: Calculator, component: CalculatorApp, defaultWidth: 300, defaultHeight: 450 },
  browser: { name: 'Browser', icon: Globe, component: BrowserApp, defaultWidth: 1000, defaultHeight: 600 },
  youtube: { name: 'YouTube', icon: Youtube, component: YoutubeApp, defaultWidth: 900, defaultHeight: 600 },
  photos: { name: 'Photos', icon: ImageIcon, component: PhotosApp, defaultWidth: 850, defaultHeight: 600 },
  settings: { name: 'Settings', icon: Settings, component: SettingsApp, defaultWidth: 700, defaultHeight: 500 },
  terminal: { name: 'Terminal', icon: TerminalSquare, component: TerminalApp, defaultWidth: 650, defaultHeight: 450 },
  music: { name: 'Music', icon: Music, component: MusicApp, defaultWidth: 800, defaultHeight: 550 },
  calendar: { name: 'Calendar', icon: Calendar, component: CalendarApp, defaultWidth: 900, defaultHeight: 600 },
  weather: { name: 'Weather', icon: CloudSun, component: WeatherApp, defaultWidth: 600, defaultHeight: 450 },
} as const;
