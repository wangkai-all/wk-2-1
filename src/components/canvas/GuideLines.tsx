import React from 'react'
import type { GuideLine, DistanceGuide, SnapResult } from '@/types'
import { cn } from '@/lib/utils'

interface GuideLinesProps {
  snapResult: SnapResult | null
  zoom: number
  panX: number
  panY: number
  enabled?: boolean
  className?: string
}

const GuideLines: React.FC<GuideLinesProps> = ({
  snapResult,
  zoom,
  panX,
  panY,
  enabled = true,
  className,
}) => {
  if (!enabled || !snapResult || !snapResult.snapped) return null

  const { horizontalGuide, verticalGuide, centerGuide, distanceGuides } = snapResult

  const renderGuideLine = (guide: GuideLine) => {
    const isVertical = guide.type === 'left' || guide.type === 'right' || guide.type === 'center-h'
    const position = guide.position * zoom + (isVertical ? panX : panY)

    const lineStyle: React.CSSProperties = isVertical
      ? {
          left: position,
          top: 0,
          width: 1,
          height: '100%',
        }
      : {
          top: position,
          left: 0,
          height: 1,
          width: '100%',
        }

    return (
      <div
        key={`${guide.type}-${guide.position}`}
        className="absolute bg-red-500"
        style={lineStyle}
      />
    )
  }

  const renderDistanceGuide = (guide: DistanceGuide, index: number) => {
    const fromX = guide.from.x * zoom + panX
    const fromY = guide.from.y * zoom + panY
    const toX = guide.to.x * zoom + panX
    const toY = guide.to.y * zoom + panY

    const isHorizontal = Math.abs(fromY - toY) < 5
    const isVertical = Math.abs(fromX - toX) < 5

    if (!isHorizontal && !isVertical) return null

    const lineStyle: React.CSSProperties = isHorizontal
      ? {
          left: Math.min(fromX, toX),
          top: fromY,
          width: Math.abs(toX - fromX),
          height: 1,
        }
      : {
          top: Math.min(fromY, toY),
          left: fromX,
          height: Math.abs(toY - fromY),
          width: 1,
        }

    const labelX = (fromX + toX) / 2
    const labelY = (fromY + toY) / 2

    return (
      <React.Fragment key={`distance-${index}`}>
        <div
          className="absolute bg-purple-500"
          style={lineStyle}
        />
        {isHorizontal && (
          <div
            className="absolute px-1 text-xs text-white bg-purple-500 rounded transform -translate-x-1/2 -translate-y-full"
            style={{
              left: labelX,
              top: fromY - 4,
            }}
          >
            {Math.round(guide.distance)}
          </div>
        )}
        {isVertical && (
          <div
            className="absolute px-1 text-xs text-white bg-purple-500 rounded transform -translate-y-1/2 translate-x-2"
            style={{
              left: fromX + 4,
              top: labelY,
            }}
          >
            {Math.round(guide.distance)}
          </div>
        )}
      </React.Fragment>
    )
  }

  return (
    <div className={cn('absolute inset-0 pointer-events-none', className)} style={{ zIndex: 100 }}>
      {horizontalGuide && renderGuideLine(horizontalGuide)}
      {verticalGuide && renderGuideLine(verticalGuide)}
      {centerGuide && renderGuideLine(centerGuide)}
      {distanceGuides.map((guide, index) => renderDistanceGuide(guide, index))}
    </div>
  )
}

export default GuideLines
