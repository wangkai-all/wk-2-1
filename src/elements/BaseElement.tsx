import React, { useCallback } from 'react'
import type { AnyElement } from '@/types'
import { getElementConfig } from './registry'
import type { ElementRendererProps } from './registry'

interface BaseElementProps {
  element: AnyElement
  isSelected: boolean
  onMouseDown: (e: React.MouseEvent, element: AnyElement) => void
  onDoubleClick: (e: React.MouseEvent, element: AnyElement) => void
}

const BaseElement: React.FC<BaseElementProps> = ({
  element,
  isSelected,
  onMouseDown,
  onDoubleClick,
}) => {
  const config = getElementConfig(element.type)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (element.locked) {
        e.stopPropagation()
        return
      }
      onMouseDown(e, element)
    },
    [element, onMouseDown]
  )

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (element.locked) {
        e.stopPropagation()
        return
      }
      onDoubleClick(e, element)
    },
    [element, onDoubleClick]
  )

  if (!config) {
    console.warn(`No renderer registered for element type: ${element.type}`)
    return null
  }

  if (!element.visible) {
    return null
  }

  const Renderer = config.renderer as React.ComponentType<ElementRendererProps>

  const rendererProps: ElementRendererProps = {
    element,
    isSelected,
    onMouseDown: handleMouseDown,
    onDoubleClick: handleDoubleClick,
  }

  const wrapperStyle: React.CSSProperties = {
    position: 'absolute',
    left: element.x,
    top: element.y,
    width: element.width,
    height: element.height,
    transform: `rotate(${element.rotation}deg) scaleX(${element.flippedX ? -1 : 1}) scaleY(${element.flippedY ? -1 : 1})`,
    transformOrigin: 'center center',
    opacity: element.opacity,
    zIndex: element.zIndex,
    cursor: element.locked ? 'not-allowed' : isSelected ? 'move' : 'pointer',
    pointerEvents: element.locked ? 'none' : 'auto',
  }

  if (element.blendMode) {
    wrapperStyle.mixBlendMode = element.blendMode
  }

  return (
    <div
      data-element-id={element.id}
      data-element-type={element.type}
      style={wrapperStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      <Renderer {...rendererProps} />
      {isSelected && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: '2px solid #3b82f6',
            pointerEvents: 'none',
            boxSizing: 'border-box',
          }}
        />
      )}
    </div>
  )
}

export default BaseElement
