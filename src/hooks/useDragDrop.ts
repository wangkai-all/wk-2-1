import { useCallback, useRef, useState } from 'react';
import type { ElementType, AnyElement } from '@/types';
import { useElementStore, useCanvasStore } from '@/stores';
import { createElement, getDefaultElementSize } from '@/elements';

export function useDragDrop() {
  const [draggingType, setDraggingType] = useState<ElementType | null>(null);
  const { addElement, captureToHistory } = useElementStore();
  const { zoom, panX, panY } = useCanvasStore();
  const dragData = useRef<{ type: ElementType; width: number; height: number } | null>(null);

  const handleDragStart = useCallback((type: ElementType) => {
    const defaultSize = getDefaultElementSize(type);
    const width = defaultSize?.width || 100;
    const height = defaultSize?.height || 100;

    dragData.current = { type, width, height };
    setDraggingType(type);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();

    if (!dragData.current) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const x = (clientX - panX) / zoom - dragData.current.width / 2;
    const y = (clientY - panY) / zoom - dragData.current.height / 2;

    const newElement = createElement(
      dragData.current.type,
      x,
      y,
      dragData.current.width,
      dragData.current.height
    );

    if (newElement) {
      captureToHistory();

      const { id, zIndex, createdAt, updatedAt, ...elementData } = newElement;
      addElement(elementData);
    }

    dragData.current = null;
    setDraggingType(null);
  }, [zoom, panX, panY, addElement, captureToHistory]);

  const handleDragEnd = useCallback(() => {
    dragData.current = null;
    setDraggingType(null);
  }, []);

  return {
    handleDragStart,
    handleDrop,
    handleDragOver,
    handleDragEnd,
    draggingType,
  };
}
