import { useWindowContext } from '@/contexts/WindowContext';
import { appsConfig } from '@/apps';
import { motion } from 'framer-motion';

export const Dock = () => {
  const { openWindow, windows } = useWindowContext();

  return (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-panel rounded-2xl px-2 py-2 flex items-end gap-2">
        {Object.entries(appsConfig).map(([id, config]) => {
          const isOpen = windows.some(w => w.appId === id);
          const Icon = config.icon;
          
          return (
            <div key={id} className="relative group flex flex-col items-center justify-end">
              <div className="absolute -top-10 bg-background/80 backdrop-blur-md px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {config.name}
              </div>
              <motion.button
                whileHover={{ scale: 1.2, y: -5 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => openWindow(id as any)}
                className="w-12 h-12 bg-white/10 dark:bg-white/5 rounded-xl border border-white/20 flex items-center justify-center shadow-sm relative transition-all"
                style={{ originY: 1 }}
              >
                <Icon className="w-6 h-6 text-foreground/80 drop-shadow-md" />
              </motion.button>
              {isOpen && (
                <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-foreground/50" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
