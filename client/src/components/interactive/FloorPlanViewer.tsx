import React, { useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { FloorPlan } from '../../types';

interface FloorPlanViewerProps {
  plan: FloorPlan;
  homeName: string;
}

const ZONE_FILL: Record<string, string> = {
  living: '#F5F3EE',
  sleeping: '#EFEAE0',
  utility: '#E3DDD1',
  terrace: '#D9CBB6',
};

export const FloorPlanViewer: React.FC<FloorPlanViewerProps> = ({ plan, homeName }) => {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      await wrapperRef.current.requestFullscreen().catch(() => undefined);
      setFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => undefined);
      setFullscreen(false);
    }
  };

  const reset = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastPos.x;
    const dy = e.clientY - lastPos.y;
    setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = () => setDragging(false);

  return (
    <div
      ref={wrapperRef}
      className="bg-pure border border-charcoal/15 flex flex-col overflow-hidden"
    >
      {/* Controls bar */}
      <div className="px-5 py-3.5 border-b border-charcoal/12 bg-ivory/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-oak font-medium">
            Conceptual Spatial Plan
          </div>
          <div className="font-heading text-sm font-medium text-forest">
            {homeName} — {plan.totalAreaSqm} m² ({plan.externalLengthM}m × {plan.externalWidthM}m)
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.6, Number((s + 0.25).toFixed(2))))}
            className="p-2 border border-charcoal/15 bg-pure hover:bg-forest hover:text-ivory transition-colors"
            title="Zoom in floor plan"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.25).toFixed(2))))}
            className="p-2 border border-charcoal/15 bg-pure hover:bg-forest hover:text-ivory transition-colors"
            title="Zoom out floor plan"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={reset}
            className="p-2 border border-charcoal/15 bg-pure hover:bg-forest hover:text-ivory transition-colors"
            title="Reset view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 border border-charcoal/15 bg-pure hover:bg-forest hover:text-ivory transition-colors"
            title="Fullscreen floor plan"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Interactive Drawing Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative h-[380px] md:h-[460px] bg-[#FAF9F6] overflow-hidden touch-none cursor-grab active:cursor-grabbing flex items-center justify-center p-6"
      >
        <div
          className="transition-transform duration-100 ease-out w-full max-w-3xl"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          }}
        >
          <svg
            viewBox="0 0 100 100"
            className="w-full h-auto drop-shadow-sm"
            role="img"
            aria-label={`${homeName} conceptual floor plan`}
          >
            {/* Subtle Architectural Grid */}
            <defs>
              <pattern id="archGrid" width="5" height="5" patternUnits="userSpaceOnUse">
                <path
                  d="M 5 0 L 0 0 0 5"
                  fill="none"
                  stroke="#182820"
                  strokeOpacity="0.06"
                  strokeWidth="0.15"
                />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#archGrid)" />

            {/* External Dimension Callouts */}
            <line x1="8" y1="6" x2="92" y2="6" stroke="#182820" strokeWidth="0.3" />
            <text
              x="50"
              y="4.5"
              textAnchor="middle"
              fontSize="2.4"
              fill="#182820"
              fontFamily="Manrope, sans-serif"
            >
              {plan.externalLengthM} m (approx.)
            </text>

            {/* Rooms */}
            {plan.rooms.map((room) => {
              const isSelected = selectedRoom === room.name;
              return (
                <g
                  key={room.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedRoom(isSelected ? null : room.name);
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.w}
                    height={room.h}
                    fill={isSelected ? '#E6DEC8' : ZONE_FILL[room.zone] || '#F5F3EE'}
                    stroke="#182820"
                    strokeWidth={isSelected ? '0.9' : '0.65'}
                  />
                  {/* Glazing highlight line along outer boundary */}
                  <line
                    x1={room.x + 2}
                    y1={room.y + room.h}
                    x2={room.x + room.w - 2}
                    y2={room.y + room.h}
                    stroke="#C1AD91"
                    strokeWidth="0.8"
                  />
                  <text
                    x={room.x + room.w / 2}
                    y={room.y + room.h / 2 - 1.5}
                    textAnchor="middle"
                    fontSize="2.5"
                    fontWeight="600"
                    fill="#182820"
                    fontFamily="Manrope, sans-serif"
                  >
                    {room.name}
                  </text>
                  <text
                    x={room.x + room.w / 2}
                    y={room.y + room.h / 2 + 2.5}
                    textAnchor="middle"
                    fontSize="2.0"
                    fill="#555"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {room.areaSqm} m² · {room.dimensions}
                  </text>
                </g>
              );
            })}

            {/* North Compass Indicator */}
            <g transform="translate(93, 92)">
              <circle cx="0" cy="0" r="3.2" fill="none" stroke="#182820" strokeWidth="0.3" />
              <path d="M0 -2.4 L1 1.2 L0 0.4 L-1 1.2 Z" fill="#182820" />
            </g>
          </svg>
        </div>

        <div className="absolute bottom-3 left-4 text-[11px] text-charcoal/65 bg-pure/90 px-2.5 py-1 border border-charcoal/10">
          Drag to pan · Tap a room to inspect · Zoom: {Math.round(scale * 100)}%
        </div>
      </div>

      {/* Room Schedule & Mandatory Disclaimer */}
      <div className="p-5 border-t border-charcoal/12 bg-ivory/40 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="flex flex-wrap gap-2">
          {plan.rooms.map((r) => (
            <button
              key={r.name}
              type="button"
              onClick={() => setSelectedRoom(r.name)}
              className={`text-xs px-3 py-1.5 border transition-colors ${
                selectedRoom === r.name
                  ? 'bg-forest text-ivory border-forest'
                  : 'bg-pure border-charcoal/15 text-charcoal hover:border-oak'
              }`}
            >
              {r.name}: <strong>{r.areaSqm} m²</strong>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-charcoal/70 md:text-right leading-relaxed">
          {plan.disclaimer}
        </p>
      </div>
    </div>
  );
};
