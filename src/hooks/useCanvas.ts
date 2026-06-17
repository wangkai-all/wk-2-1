import { useCallback, useRef, useState } from 'react';
import { useCanvasStore } from '@/stores';
import { MIN_ZOOM, MAX_ZOOM } from '@/constants';

export function useCanvas() {
  const { zoom, panX, panY, setZoom, setPan } = useCanvasStore();
  const [isPanning, setIsPanning] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const isSpacePressed = useRef(false);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.min(Math.max(zoom * delta, MIN_ZOOM), MAX_ZOOM);

    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newPanX = mouseX - (mouseX - panX) * (newZoom / zoom);
    const newPanY = mouseY - (mouseY - panY) * (newZoom / zoom);

    setZoom(newZoom);
    setPan(newPanX, newPanY);
  }, [zoom, panX, panY, setZoom, setPan]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0 && !isSpacePressed.current) return;

    const target = e.target as HTMLElement;
    if (target.closest('[data-element]') && !isSpacePressed.current) return;

    e.preventDefault();
    setIsPanning(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;

    e.preventDefault();
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;

    setPan(panX + dx, panY + dy);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  }, [isPanning, panX, panY, setPan]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.code === 'Space' && !e.repeat) {
      isSpacePressed.current = true;
    }

    if (e.ctrlKey || e.metaKey) {
      if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        e.preventDefault();
        setZoom(Math.min(zoom * 1.1, MAX_ZOOM));
      }
      if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        setZoom(Math.max(zoom * 0.9, MIN_ZOOM));
      }
      if (e.code === 'Digit0') {
        e.preventDefault();
        setZoom(1);
        setPan(0, 0);
      }
    }

    if (e.code === 'ArrowUp') {
      e.preventDefault();
      setPan(panX, panY + 20);
    }
    if (e.code === 'ArrowDown') {
      e.preventDefault();
      setPan(panX, panY - 20);
    }
    if (e.code === 'ArrowLeft') {
      e.preventDefault();
      setPan(panX + 20, panY);
    }
    if (e.code === 'ArrowRight') {
      e.preventDefault();
      setPan(panX - 20, panY);
    }
  }, [zoom, panX, panY, setZoom, setPan]);

  const handleKeyUp = useCallback((e: React.KeyboardEvent) => {
    if (e.code === 'Space') {
      isSpacePressed.current = false;
    }
  }, []);

  return {
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleKeyDown,
    handleKeyUp,
    isPanning,
  };
}
