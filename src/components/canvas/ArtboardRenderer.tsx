import React from 'react'
import type { Artboard, AnyElement } from '@/types'
import BaseElement from '@/elements/BaseElement'
import { cn } from '@/lib/utils'

interface ArtboardRendererProps {
  artboard: Artboard
  zoom: number
  panX: number
  panY: number
  selectedElementIds: string[]
  onElementMouseDown: (e: React.MouseEvent, element: AnyElement) => void
  onElementDoubleClick: (e: React.MouseEvent, element: AnyElement) => void
  className?: string
}

const ArtboardRenderer: React.FC<ArtboardRendererProps> = ({
  artboard,
  zoom,
  panX,
  panY,
  selectedElementIds,
  onElementMouseDown,
  onElementDoubleClick,
  className,
}) => {
  const x = artboard.x * zoom + panX
  const y = artboard.y * zoom + panY
  const width = artboard.width * zoom
  const height = artboard.height * zoom

  const sortedElements = [...artboard.elements].sort((a, b) => a.zIndex - b.zIndex)

  return (
    <div
      className={cn('absolute shadow-xl', className)}
      style={{
        left: x,
        top: y,
        width,
        height,
        backgroundColor: artboard.backgroundColor,
        transform: `scale(1)`,
        transformOrigin: 'top left',
      }}
    >
      {artboard.backgroundElement && (
        <BaseElement
          element={artboard.backgroundElement}
          isSelected={false}
          onMouseDown={onElementMouseDown}
          onDoubleClick={onElementDoubleClick}
        />
      )}

      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
        }}
      >
        {sortedElements.map((element) => (
          <BaseElement
            key={element.id}
            element={element}
            isSelected={selectedElementIds.includes(element.id)}
            onMouseDown={onElementMouseDown}
            onDoubleClick={onElementDoubleClick}
          />
        ))}
      </div>

      <div
        className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 text-xs text-gray-500 bg-white/80 rounded whitespace-nowrap"
      >
        {artboard.name}
      </div>
    </div>
  )
}

export default ArtboardRenderer
