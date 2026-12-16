import React, { useEffect, useState } from 'react';
import { Compass, Pause, Play } from 'lucide-react';

interface PanoramicViewerProps {
  imageUrl: string;
  title: string;
}

export const PanoramicViewer: React.FC<PanoramicViewerProps> = ({ imageUrl, title }) => {
  const [offsetX, setOffsetX] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [autoPan, setAutoPan] = useState(true);

  useEffect(() => {
    if (!autoPan || dragging) return;
    const id = window.setInterval(() => {
      setOffsetX((prev) => (prev + 0.12) % 100);
    }, 30);
    return () => window.clearInterval(id);
  }, [autoPan, dragging]);

  return (
    <div className="relative border border-charcoal/15 bg-forest overflow-hidden select-none">
      <div className="px-5 py-3 bg-forest text-ivory flex items-center justify-between border-b border-ivory/15">
        <div className="flex items-center gap-2 text-xs">
          <Compass className="w-4 h-4 text-oak" />
          <span className="uppercase tracking-[0.18em]">
            Interactive Interior Perspective — {title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAutoPan(!autoPan)}
          className="text-xs px-3 py-1 border border-ivory/25 hover:border-oak inline-flex items-center gap-1.5"
        >
          {autoPan ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{autoPan ? 'Pause Pan' : 'Auto Pan'}</span>
        </button>
      </div>

      <div
        onPointerDown={(e) => {
          setDragging(true);
          setAutoPan(false);
          setStartX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          const delta = (e.clientX - startX) * 0.14;
          setStartX(e.clientX);
          setOffsetX((prev) => Math.max(0, Math.min(100, prev - delta)));
        }}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
        className="h-[340px] md:h-[440px] w-full cursor-grab active:cursor-grabbing relative overflow-hidden touch-none"
        style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: '185% auto',
          backgroundPosition: `${offsetX}% center`,
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute bottom-4 left-4 bg-forest/85 text-ivory text-[11px] px-3 py-1.5 backdrop-blur-sm">
          Drag horizontally to look across interior glazing &amp; timber millwork · Conceptual view
        </div>
      </div>
    </div>
  );
};
