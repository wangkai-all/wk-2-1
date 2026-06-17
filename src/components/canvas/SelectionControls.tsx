import React from 'react'
import type { ResizeHandle, AnyElement } from '@/types'
import { cn } from '@/lib/utils'

interface SelectionControlsProps {
  element: AnyElement
  zoom: number
  panX: number
  panY: number
  onResizeStart: (handle: ResizeHandle, e: React.MouseEvent) => void
  onRotateStart: (e: React.MouseEvent) => void
  className?: string
}

const HANDLE_SIZE = 8

const handles: { handle: ResizeHandle; position: string; cursor: string }[] = [
  { handle: 'nw', position: 'top-0 left-0 -translate-x-1/2 -translate-y-1/2', cursor: 'nw-resize' },
  { handle: 'n', position: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2', cursor: 'n-resize' },
  { handle: 'ne', position: 'top-0 right-0 translate-x-1/2 -translate-y-1/2', cursor: 'ne-resize' },
  { handle: 'e', position: 'top-1/2 right-0 translate-x-1/2 -translate-y-1/2', cursor: 'e-resize' },
  { handle: 'se', position: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2', cursor: 'se-resize' },
  { handle: 's', position: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2', cursor: 's-resize' },
  { handle: 'sw', position: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2', cursor: 'sw-resize' },
  { handle: 'w', position: 'top-1/2 left-0 -translate-x-1/2 -translate-y-1/2', cursor: 'w-resize' },
]

const SelectionControls: React.FC<SelectionControlsProps> = ({
  element,
  zoom,
  panX,
  panY,
  onResizeStart,
  onRotateStart,
  className,
}) => {
  const x = element.x * zoom + panX
  const y = element.y * zoom + panY
  const width = element.width * zoom
  const height = element.height * zoom

  const handleResizeMouseDown = (handle: ResizeHandle) => (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onResizeStart(handle, e)
  }

  const handleRotateMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onRotateStart(e)
  }

  const rotationOriginX = x + width / 2
  const rotationOriginY = y - 20

  return (
    <div
      className={cn('absolute pointer-events-none', className)}
      style={{
        zIndex: 1000,
      }}
    >
      <div
        className="absolute border-2 border-blue-500 pointer-events-auto"
        style={{
          left: x,
          top: y,
          width,
          height,
          transform: `rotate(${element.rotation}deg)`,
          transformOrigin: 'center center',
        }}
      >
        {!element.locked && (
          <>
            {handles.map(({ handle, position, cursor }) => (
              <div
                key={handle}
                className={cn(
                  'absolute w-2 h-2 bg-white border-2 border-blue-500 rounded-sm pointer-events-auto',
                  position
                )}
                style={{
                  width: HANDLE_SIZE,
                  height: HANDLE_SIZE,
                  cursor,
                }}
                onMouseDown={handleResizeMouseDown(handle)}
              />
            ))}

            <div
              className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-auto"
              style={{
                top: -20,
              }}
            >
              <div
                className="w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-pointer flex items-center justify-center"
                style={{ cursor: 'grab' }}
                onMouseDown={handleRotateMouseDown}
              >
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
              </div>
              <div
                className="w-px h-3 bg-blue-500"
              />
            </div>
          </>
        )}

        <div
          className="absolute -bottom-5 left-0 px-1.5 py-0.5 text-xs text-white bg-blue-500 rounded whitespace-nowrap"
          style={{ transform: 'translateY(100%)' }}
        >
          {Math.round(element.width)} × {Math.round(element.height)}
        </div>
      </div>
    </div>
  )
}

export default SelectionControls
