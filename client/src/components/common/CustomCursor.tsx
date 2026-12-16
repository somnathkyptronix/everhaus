import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [active, setActive] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, input, select, textarea, [data-cursor="interactive"]')
      );
      setActive(interactive);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[100] pointer-events-none hidden lg:block transition-transform duration-150 ease-out"
      style={{
        transform: `translate3d(${pos.x - (active ? 18 : 7)}px, ${pos.y - (active ? 18 : 7)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-200 ${
          active
            ? 'w-9 h-9 border-oak bg-oak/10 backdrop-blur-[1px]'
            : 'w-3.5 h-3.5 border-forest/50 bg-forest/20'
        }`}
      />
    </div>
  );
};
