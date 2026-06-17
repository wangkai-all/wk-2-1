import { useCallback, useRef, useState, useEffect } from 'react';
import type { ResizeHandle, AnyElement, Point } from '@/types';
import { useElementStore, useCanvasStore } from '@/stores';
import { transformEngine, snapEngine } from '@/engines';
import { getElementCenter } from '@/utils';
import { ROTATION_SNAP } from '@/constants';

export function useElementTransform(elementId: string) {
  const { elements, updateElement, captureToHistory, selectedIds, groupIdMap } = useElementStore();
  const { zoom, snapEnabled } = useCanvasStore();
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  const lastMousePos = useRef<Point>({ x: 0, y: 0 });
  const startElement = useRef<AnyElement | null>(null);
  const resizeHandle = useRef<ResizeHandle | null>(null);
  const rotatePivot = useRef<Point | null>(null);
  const startAngle = useRef<number>(0);
  const historyCaptured = useRef(false);

  const element = elements.find(e => e.id === elementId);
  const isSelected = selectedIds.includes(elementId);

  const getAffectedElements = useCallback((): AnyElement[] => {
    if (!element) return [];

    if (element.groupId) {
      const groupMembers = groupIdMap[element.groupId];
      if (groupMembers) {
        return elements.filter(e => groupMembers.includes(e.id));
      }
    }

    if (isSelected && selectedIds.length > 1) {
      return elements.filter(e => selectedIds.includes(e.id) && !e.locked);
    }

    return [element];
  }, [element, elements, selectedIds, groupIdMap, isSelected]);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (!element || element.locked) return;

    e.preventDefault();
    e.stopPropagation();

    const affectedElements = getAffectedElements();
    if (affectedElements.length === 0) return;

    if (!historyCaptured.current) {
      captureToHistory();
      historyCaptured.current = true;
    }

    setIsDragging(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    startElement.current = element;

    if (snapEnabled) {
      snapEngine.enable();
    } else {
      snapEngine.disable();
    }
  }, [element, captureToHistory, getAffectedElements, snapEnabled]);

  const handleResizeStart = useCallback((e: React.MouseEvent, handle: ResizeHandle) => {
    if (!element || element.locked) return;

    e.preventDefault();
    e.stopPropagation();

    if (!historyCaptured.current) {
      captureToHistory();
      historyCaptured.current = true;
    }

    setIsResizing(true);
    resizeHandle.current = handle;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    startElement.current = element;
  }, [element, captureToHistory]);

  const handleRotateStart = useCallback((e: React.MouseEvent) => {
    if (!element || element.locked) return;

    e.preventDefault();
    e.stopPropagation();

    if (!historyCaptured.current) {
      captureToHistory();
      historyCaptured.current = true;
    }

    setIsRotating(true);
    const center = getElementCenter(element);
    rotatePivot.current = center;
    startAngle.current = Math.atan2(e.clientY - center.y, e.clientX - center.x) * (180 / Math.PI);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    startElement.current = element;
  }, [element, captureToHistory]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging && !isResizing && !isRotating) return;
    if (!startElement.current) return;

    e.preventDefault();

    const dx = (e.clientX - lastMousePos.current.x) / zoom;
    const dy = (e.clientY - lastMousePos.current.y) / zoom;

    const affectedElements = getAffectedElements();

    if (isDragging) {
      affectedElements.forEach(el => {
        const moved = transformEngine.move(el, dx, dy);
        
        if (snapEnabled) {
          const snapResult = snapEngine.checkSnap(moved, elements);
          if (snapResult.snapped) {
            if (snapResult.snapX !== undefined) {
              moved.x = snapResult.snapX;
            }
            if (snapResult.snapY !== undefined) {
              moved.y = snapResult.snapY;
            }
          }
        }

        updateElement(el.id, { x: moved.x, y: moved.y });
      });
    }

    if (isResizing && resizeHandle.current) {
      affectedElements.forEach(el => {
        const resized = transformEngine.resize(
          el,
          resizeHandle.current!,
          dx,
          dy,
          {
            preserveAspectRatio: e.shiftKey,
            transformFromCenter: e.altKey,
          }
        );
        updateElement(el.id, {
          x: resized.x,
          y: resized.y,
          width: resized.width,
          height: resized.height,
        });
      });
    }

    if (isRotating && rotatePivot.current) {
      const currentAngle = Math.atan2(
        e.clientY - rotatePivot.current.y,
        e.clientX - rotatePivot.current.x
      ) * (180 / Math.PI);
      let angleDiff = currentAngle - startAngle.current;

      if (e.shiftKey) {
        angleDiff = Math.round(angleDiff / ROTATION_SNAP) * ROTATION_SNAP;
      }

      affectedElements.forEach(el => {
        const rotated = transformEngine.rotate(el, angleDiff, rotatePivot.current!);
        updateElement(el.id, {
          x: rotated.x,
          y: rotated.y,
          width: rotated.width,
          height: rotated.height,
          rotation: rotated.rotation,
        });
      });

      startAngle.current = currentAngle - angleDiff;
    }

    lastMousePos.current = { x: e.clientX, y: e.clientY };
  }, [isDragging, isResizing, isRotating, zoom, getAffectedElements, snapEnabled, elements, updateElement]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    setIsRotating(false);
    resizeHandle.current = null;
    rotatePivot.current = null;
    startElement.current = null;
    historyCaptured.current = false;
  }, []);

  useEffect(() => {
    if (isDragging || isResizing || isRotating) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, isRotating, handleMouseMove, handleMouseUp]);

  return {
    handleDragStart,
    handleResizeStart,
    handleRotateStart,
    isDragging,
    isResizing,
    isRotating,
  };
}
