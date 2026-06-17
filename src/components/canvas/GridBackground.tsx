import React from 'react'
import { cn } from '@/lib/utils'

interface GridBackgroundProps {
  zoom: number
  panX: number
  panY: number
  visible?: boolean
  gridSize?: number
  className?: string
}

const GridBackground: React.FC<GridBackgroundProps> = ({
  zoom,
  panX,
  panY,
  visible = true,
  gridSize = 20,
  className,
}) => {
  if (!visible) return null

  const scaledGridSize = gridSize * zoom

  const gridPattern = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${scaledGridSize}" height="${scaledGridSize}">
      <rect width="${scaledGridSize}" height="${scaledGridSize}" fill="none"/>
      <circle cx="${scaledGridSize}" cy="${scaledGridSize}" r="1" fill="#E5E7EB"/>
    </svg>
  `

  const gridPatternUrl = `url("data:image/svg+xml;base64,${btoa(gridPattern)}")`

  const majorGridSize = scaledGridSize * 5

  const majorGridPattern = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${majorGridSize}" height="${majorGridSize}">
      <rect width="${majorGridSize}" height="${majorGridSize}" fill="none"/>
      <path d="M ${majorGridSize} 0 L 0 0 0 ${majorGridSize}" fill="none" stroke="#D1D5DB" stroke-width="1"/>
    </svg>
  `

  const majorGridPatternUrl = `url("data:image/svg+xml;base64,${btoa(majorGridPattern)}")`

  return (
    <div
      className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}
      style={{
        backgroundImage: `${majorGridPatternUrl}, ${gridPatternUrl}`,
        backgroundPosition: `${panX}px ${panY}px, ${panX}px ${panY}px`,
        backgroundColor: '#F9FAFB',
      }}
    />
  )
}

export default GridBackground
