import { useEffect, useState } from 'react';

export interface MousePos {
  x: number; // raw clientX
  y: number; // raw clientY
  normX: number; // -1 to 1
  normY: number; // -1 to 1
}

export function useMousePosition(): MousePos {
  const [mouse, setMouse] = useState<MousePos>({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
    normX: 0,
    normY: 0
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      setMouse({
        x: e.clientX,
        y: e.clientY,
        normX,
        normY
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return mouse;
}

