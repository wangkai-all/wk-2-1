import React, { useState, useRef, useCallback, useEffect } from 'react'
import type { AnyElement, Artboard, ResizeHandle, SnapResult, Point } from '@/types'
import { useCanvasStore, useElementStore } from '@/stores'
import { snapEngine, transformEngine } from '@/engines'
import { cn } from '@/lib/utils'
import { getBoundingRect } from '@/utils'
import GridBackground from './GridBackground'
import ArtboardRenderer from './ArtboardRenderer'
import SelectionControls from './SelectionControls'
import GuideLines from './GuideLines'

interface CanvasProps {
  artboards: Artboard[]
  activeArtboardId: string | null
  className?: string
  onContextMenu?: (e: React.MouseEvent, element?: AnyElement) => void
}

type InteractionMode = 'none' | 'pan' | 'select' | 'move' | 'resize' | 'rotate' | 'box-select'

const Canvas: React.FC<CanvasProps> = ({
  artboards,
  activeArtboardId,
  className,
  onContextMenu,
}) => {
  const { zoom, panX, panY, setPan, gridVisible, snapEnabled, guidesEnabled } = useCanvasStore()
  const { elements, selectedIds, selectElement, clearSelection, updateElement } = useElementStore()

  const containerRef = useRef<HTMLDivElement>(null)
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('none')
  const [snapResult, setSnapResult] = useState<SnapResult | null>(null)

  const [dragStart, setDragStart] = useState<Point | null>(null)
  const [currentMousePos, setCurrentMousePos] = useState<Point | null>(null)
  const [activeHandle, setActiveHandle] = useState<ResizeHandle | null>(null)
  const [isSpacePressed, setIsSpacePressed] = useState(false)

  const [boxSelectStart, setBoxSelectStart] = useState<Point | null>(null)
  const [boxSelectEnd, setBoxSelectEnd] = useState<Point | null>(null)

  const selectedElements = elements.filter((e) => selectedIds.includes(e.id))

  const getCanvasCoords = useCallback(
    (e: React.MouseEvent | MouseEvent): Point => {
      if (!containerRef.current) return { x: 0, y: 0 }
      const rect = containerRef.current.getBoundingClientRect()
      const x = (e.clientX - rect.left - panX) / zoom
      const y = (e.clientY - rect.top - panY) / zoom
      return { x, y }
    },
    [zoom, panX, panY]
  )

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        setIsSpacePressed(true)
        if (containerRef.current) {
          containerRef.current.style.cursor = 'grab'
        }
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false)
        if (containerRef.current) {
          containerRef.current.style.cursor = 'default'
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return

      const canvasCoords = getCanvasCoords(e)

      if (isSpacePressed || e.altKey) {
        setInteractionMode('pan')
        setDragStart({ x: e.clientX, y: e.clientY })
        return
      }

      if (e.target === containerRef.current || (e.target as HTMLElement).closest('.canvas-background')) {
        if (e.shiftKey) {
          setInteractionMode('box-select')
          setBoxSelectStart(canvasCoords)
          setBoxSelectEnd(canvasCoords)
        } else {
          clearSelection()
        }
        return
      }
    },
    [getCanvasCoords, isSpacePressed, clearSelection]
  )

  const handleElementMouseDown = useCallback(
    (e: React.MouseEvent, element: AnyElement) => {
      if (e.button !== 0) return
      e.stopPropagation()

      const isMultiSelect = e.shiftKey || e.metaKey || e.ctrlKey
      const isSelected = selectedIds.includes(element.id)

      if (!isSelected && !isMultiSelect) {
        selectElement(element.id, false)
      } else if (isMultiSelect) {
        selectElement(element.id, true)
        return
      }

      const canvasCoords = getCanvasCoords(e)
      setInteractionMode('move')
      setDragStart(canvasCoords)

      if (snapEnabled) {
        snapEngine.enable()
      }
    },
    [selectedIds, selectElement, getCanvasCoords, snapEnabled]
  )

  const handleElementDoubleClick = useCallback(
    (e: React.MouseEvent, element: AnyElement) => {
      e.stopPropagation()
      selectElement(element.id, false)
    },
    [selectElement]
  )

  const handleResizeStart = useCallback(
    (handle: ResizeHandle, e: React.MouseEvent) => {
      e.stopPropagation()
      const canvasCoords = getCanvasCoords(e)
      setInteractionMode('resize')
      setActiveHandle(handle)
      setDragStart(canvasCoords)
    },
    [getCanvasCoords]
  )

  const handleRotateStart = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      const canvasCoords = getCanvasCoords(e)
      setInteractionMode('rotate')
      setDragStart(canvasCoords)
    },
    [getCanvasCoords]
  )

  useEffect(() => {
    if (interactionMode === 'none') return

    const handleMouseMove = (e: MouseEvent) => {
      if (interactionMode === 'pan' && dragStart) {
        const dx = e.clientX - dragStart.x
        const dy = e.clientY - dragStart.y
        setPan(panX + dx, panY + dy)
        setDragStart({ x: e.clientX, y: e.clientY })
        return
      }

      if (interactionMode === 'box-select' && boxSelectStart) {
        const canvasCoords = getCanvasCoords(e)
        setBoxSelectEnd(canvasCoords)
        return
      }

      if (!dragStart || selectedIds.length === 0) return

      const canvasCoords = getCanvasCoords(e)
      const dx = canvasCoords.x - dragStart.x
      const dy = canvasCoords.y - dragStart.y

      if (interactionMode === 'move') {
        const activeArtboard = artboards.find((a) => a.id === activeArtboardId)

        selectedIds.forEach((id) => {
          const element = elements.find((e) => e.id === id)
          if (!element || element.locked) return

          const movedElement = transformEngine.move(element, dx, dy)

          if (snapEnabled && guidesEnabled) {
            const snap = snapEngine.checkSnap(movedElement, elements, activeArtboard)
            if (snap.snapped) {
              setSnapResult(snap)
              if (snap.snapX !== undefined) {
                movedElement.x = snap.snapX
              }
              if (snap.snapY !== undefined) {
                movedElement.y = snap.snapY
              }
            } else {
              setSnapResult(null)
            }
          }

          updateElement(id, {
            x: movedElement.x,
            y: movedElement.y,
          })
        })

        setDragStart(canvasCoords)
      }

      if (interactionMode === 'resize' && activeHandle) {
        selectedIds.forEach((id) => {
          const element = elements.find((e) => e.id === id)
          if (!element || element.locked) return

          const resizedElement = transformEngine.resize(element, activeHandle, dx, dy, {
            preserveAspectRatio: e.shiftKey,
          })

          updateElement(id, {
            x: resizedElement.x,
            y: resizedElement.y,
            width: resizedElement.width,
            height: resizedElement.height,
          })
        })

        setDragStart(canvasCoords)
      }

      if (interactionMode === 'rotate') {
        const firstElement = elements.find((e) => e.id === selectedIds[0])
        if (!firstElement) return

        const centerX = firstElement.x + firstElement.width / 2
        const centerY = firstElement.y + firstElement.height / 2
        const angleStart = Math.atan2(dragStart.y - centerY, dragStart.x - centerX)
        const angleCurrent = Math.atan2(canvasCoords.y - centerY, canvasCoords.x - centerX)
        const angleDelta = ((angleCurrent - angleStart) * 180) / Math.PI

        selectedIds.forEach((id) => {
          const element = elements.find((e) => e.id === id)
          if (!element || element.locked) return

          const rotatedElement = transformEngine.rotate(element, angleDelta, { x: centerX, y: centerY })

          updateElement(id, {
            x: rotatedElement.x,
            y: rotatedElement.y,
            width: rotatedElement.width,
            height: rotatedElement.height,
            rotation: rotatedElement.rotation,
          })
        })

        setDragStart(canvasCoords)
      }
    }

    const handleMouseUp = () => {
      if (interactionMode === 'box-select' && boxSelectStart && boxSelectEnd) {
        const rect = getBoundingRect([
          { x: boxSelectStart.x, y: boxSelectStart.y, width: 0, height: 0 } as any,
          { x: boxSelectEnd.x, y: boxSelectEnd.y, width: 0, height: 0 } as any,
        ])

        const selectedInBox = elements
          .filter((element) => {
            if (element.locked || !element.visible) return false
            const elementRight = element.x + element.width
            const elementBottom = element.y + element.height
            const rectRight = rect.x + rect.width
            const rectBottom = rect.y + rect.height

            return (
              element.x >= rect.x &&
              element.y >= rect.y &&
              elementRight <= rectRight &&
              elementBottom <= rectBottom
            )
          })
          .map((e) => e.id)

        if (selectedInBox.length > 0) {
          selectedInBox.forEach((id) => selectElement(id, true))
        }
      }

      setInteractionMode('none')
      setDragStart(null)
      setCurrentMousePos(null)
      setActiveHandle(null)
      setSnapResult(null)
      setBoxSelectStart(null)
      setBoxSelectEnd(null)
      snapEngine.disable()

      if (containerRef.current && !isSpacePressed) {
        containerRef.current.style.cursor = 'default'
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [
    interactionMode,
    dragStart,
    selectedIds,
    elements,
    activeHandle,
    snapEnabled,
    guidesEnabled,
    panX,
    panY,
    setPan,
    updateElement,
    selectElement,
    getCanvasCoords,
    boxSelectStart,
    boxSelectEnd,
    artboards,
    activeArtboardId,
    isSpacePressed,
  ])

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      if (onContextMenu) {
        const target = e.target as HTMLElement
        const elementId = target.closest('[data-element-id]')?.getAttribute('data-element-id')
        const element = elementId ? elements.find((el) => el.id === elementId) : undefined
        onContextMenu(e, element)
      }
    },
    [elements, onContextMenu]
  )

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()
      e.stopPropagation()

      const { zoomIn, zoomOut, setZoom } = useCanvasStore.getState()
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      const newZoom = Math.min(Math.max(useCanvasStore.getState().zoom + delta, 0.1), 5)
      setZoom(newZoom)
    },
    []
  )

  const getBoxSelectStyle = (): React.CSSProperties | null => {
    if (!boxSelectStart || !boxSelectEnd) return null

    const x = Math.min(boxSelectStart.x, boxSelectEnd.x) * zoom + panX
    const y = Math.min(boxSelectStart.y, boxSelectEnd.y) * zoom + panY
    const width = Math.abs(boxSelectEnd.x - boxSelectStart.x) * zoom
    const height = Math.abs(boxSelectEnd.y - boxSelectStart.y) * zoom

    return {
      left: x,
      top: y,
      width,
      height,
    }
  }

  const boxSelectStyle = getBoxSelectStyle()

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full h-full overflow-hidden bg-gray-100',
        interactionMode === 'pan' && 'cursor-grabbing',
        className
      )}
      onMouseDown={handleCanvasMouseDown}
      onContextMenu={handleContextMenu}
      onWheel={handleWheel}
    >
      <GridBackground
        zoom={zoom}
        panX={panX}
        panY={panY}
        visible={gridVisible}
      />

      <div className="canvas-background absolute inset-0" onClick={handleCanvasMouseDown} />

      {artboards.map((artboard) => (
        <ArtboardRenderer
          key={artboard.id}
          artboard={artboard}
          zoom={zoom}
          panX={panX}
          panY={panY}
          selectedElementIds={selectedIds}
          onElementMouseDown={handleElementMouseDown}
          onElementDoubleClick={handleElementDoubleClick}
        />
      ))}

      {selectedElements.map((element) => (
        <SelectionControls
          key={`controls-${element.id}`}
          element={element}
          zoom={zoom}
          panX={panX}
          panY={panY}
          onResizeStart={handleResizeStart}
          onRotateStart={handleRotateStart}
        />
      ))}

      {guidesEnabled && snapResult && (
        <GuideLines
          snapResult={snapResult}
          zoom={zoom}
          panX={panX}
          panY={panY}
          enabled={guidesEnabled}
        />
      )}

      {boxSelectStyle && (
        <div
          className="absolute border-2 border-blue-500 bg-blue-500/10 pointer-events-none"
          style={boxSelectStyle}
        />
      )}
    </div>
  )
}

export default Canvas
