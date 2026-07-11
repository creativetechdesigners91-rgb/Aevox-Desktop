import { useRef } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { X, Minus, Plus } from 'lucide-react';
import { useWindowContext, WindowState } from '@/contexts/WindowContext';
import { appsConfig } from '@/apps';

export const Window = ({ win }: { win: WindowState }) => {
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow } = useWindowContext();
  const constraintsRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();

  const AppContent = appsConfig[win.appId].component;

  if (win.minimized) {
    return null;
  }

  return (
    <motion.div
      drag={!win.maximized}
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.95, x: win.x, y: win.y }}
      animate={
        win.maximized
          ? { opacity: 1, scale: 1, x: 0, y: 0, width: '100%', height: '100%' }
          : { opacity: 1, scale: 1, width: win.width, height: win.height }
      }
      transition={{ type: 'spring', stiffness: 300, damping: 30, duration: 0.2 }}
      style={{ zIndex: win.zIndex }}
      className="absolute window-panel"
      onPointerDownCapture={() => focusWindow(win.id)}
    >
      <div
        className="window-titlebar h-10 flex items-center justify-between px-3 select-none bg-background/50 border-b border-border/50"
        onPointerDown={(e) => {
          if (!win.maximized) dragControls.start(e);
        }}
      >
        <div className="flex gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); closeWindow(win.id); }} 
            className="w-3 h-3 rounded-full bg-[#FF5F57] border border-[#E0443E] hover:bg-[#FF5F57]/80 flex items-center justify-center group"
          >
            <X className="w-2 h-2 opacity-0 group-hover:opacity-100 text-black/60" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); minimizeWindow(win.id); }} 
            className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA125] hover:bg-[#FFBD2E]/80 flex items-center justify-center group"
          >
            <Minus className="w-2 h-2 opacity-0 group-hover:opacity-100 text-black/60" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); maximizeWindow(win.id); }} 
            className="w-3 h-3 rounded-full bg-[#28C840] border border-[#22A736] hover:bg-[#28C840]/80 flex items-center justify-center group"
          >
            <Plus className="w-2 h-2 opacity-0 group-hover:opacity-100 text-black/60" />
          </button>
        </div>
        <div className="font-semibold text-sm text-foreground/80 flex-1 text-center pointer-events-none">
          {win.title}
        </div>
        <div className="w-14" /> {/* spacer to balance controls */}
      </div>
      <div className="flex-1 overflow-hidden relative bg-background">
        <AppContent />
      </div>
    </motion.div>
  );
};
