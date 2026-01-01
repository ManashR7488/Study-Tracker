import { useRef, useEffect, useState } from 'react';
import { Activity, X } from 'lucide-react';

/**
 * Performance monitoring overlay for development
 * Tracks render count, FPS, and streaming metrics
 */
export default function PerformanceMonitor({ messageCount, isStreaming, chunkCount }) {
  const [visible, setVisible] = useState(false);
  const renderCountRef = useRef(0);
  const fpsRef = useRef(0);
  const lastFrameTimeRef = useRef(Date.now());
  const frameCountRef = useRef(0);

  // Track renders
  renderCountRef.current++;

  // Calculate FPS
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastFrameTimeRef.current;
      fpsRef.current = Math.round((frameCountRef.current * 1000) / delta);
      frameCountRef.current = 0;
      lastFrameTimeRef.current = now;
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Count frames
  useEffect(() => {
    frameCountRef.current++;
  });

  // Keyboard shortcut: Ctrl+Shift+P
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setVisible(v => !v);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  if (!visible || !import.meta.env.DEV) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black/90 text-white text-xs font-mono p-4 rounded-lg shadow-2xl z-50 min-w-[200px]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-green-400" />
          <span className="font-bold">Performance</span>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="text-gray-400 hover:text-white"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
      
      <div className="space-y-1">
        <div className="flex justify-between">
          <span className="text-gray-400">FPS:</span>
          <span className={fpsRef.current < 30 ? 'text-red-400' : 'text-green-400'}>
            {fpsRef.current}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-400">Renders:</span>
          <span className={renderCountRef.current > 100 ? 'text-yellow-400' : 'text-gray-200'}>
            {renderCountRef.current}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-400">Messages:</span>
          <span>{messageCount}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-400">Streaming:</span>
          <span className={isStreaming ? 'text-blue-400' : 'text-gray-500'}>
            {isStreaming ? 'Yes' : 'No'}
          </span>
        </div>
        
        {isStreaming && (
          <div className="flex justify-between">
            <span className="text-gray-400">Chunks:</span>
            <span className="text-blue-400">{chunkCount || 0}</span>
          </div>
        )}
      </div>
      
      <div className="mt-2 pt-2 border-t border-gray-700 text-[10px] text-gray-500">
        Press Ctrl+Shift+P to toggle
      </div>
    </div>
  );
}
