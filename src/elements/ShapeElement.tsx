import React from 'react'
import { Shapes } from 'lucide-react'
import type { ShapeElement as ShapeElementType, Fill, Stroke, ShapeType, LinearGradientFill, RadialGradientFill } from '@/types'
import { registerElement, type ElementRendererProps, type PropertyPanelProps } from './registry'
import { generateId } from '@/utils'
import { shapes, getShapeData } from '@/data/shapes'

const fillToSvgPaint = (fill: Fill, elementId: string): { fill: string; defs?: string } => {
  if (fill.type === 'solid') {
    return { fill: fill.color }
  }

  const gradientId = `gradient-${elementId}`
  let gradientDef = ''

  if (fill.type === 'linear') {
    const stops = fill.stops
      .map((stop) => `<stop offset="${stop.offset * 100}%" stop-color="${stop.color}" />`)
      .join('')
    gradientDef = `<linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="0%" gradientTransform="rotate(${fill.angle}, 0.5, 0.5)">${stops}</linearGradient>`
  } else if (fill.type === 'radial') {
    const stops = fill.stops
      .map((stop) => `<stop offset="${stop.offset * 100}%" stop-color="${stop.color}" />`)
      .join('')
    gradientDef = `<radialGradient id="${gradientId}" cx="${fill.cx * 100}%" cy="${fill.cy * 100}%" r="${fill.r * 100}%">${stops}</radialGradient>`
  }

  return { fill: `url(#${gradientId})`, defs: `<defs>${gradientDef}</defs>` }
}

const renderShapeContent = (element: ShapeElementType, fill: string) => {
  const { shapeType, width, height, borderRadius } = element

  const strokeAttrs = element.stroke
    ? `stroke="${element.stroke.color}" stroke-width="${element.stroke.width}"`
    : ''

  switch (shapeType) {
    case 'rect':
      return (
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          rx={borderRadius || 0}
          ry={borderRadius || 0}
          fill={fill}
          stroke={element.stroke?.color}
          strokeWidth={element.stroke?.width}
        />
      )

    case 'circle':
      return (
        <circle
          cx={width / 2}
          cy={height / 2}
          r={Math.min(width, height) / 2}
          fill={fill}
          stroke={element.stroke?.color}
          strokeWidth={element.stroke?.width}
        />
      )

    case 'ellipse':
      return (
        <ellipse
          cx={width / 2}
          cy={height / 2}
          rx={width / 2}
          ry={height / 2}
          fill={fill}
          stroke={element.stroke?.color}
          strokeWidth={element.stroke?.width}
        />
      )

    case 'triangle':
      return (
        <polygon
          points={`${width / 2},0 ${width},${height} 0,${height}`}
          fill={fill}
          stroke={element.stroke?.color}
          strokeWidth={element.stroke?.width}
        />
      )

    case 'diamond':
      return (
        <polygon
          points={`${width / 2},0 ${width},${height / 2} ${width / 2},${height} 0,${height / 2}`}
          fill={fill}
          stroke={element.stroke?.color}
          strokeWidth={element.stroke?.width}
        />
      )

    case 'line':
      return (
        <line
          x1="0"
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke={element.stroke?.color || fill}
          strokeWidth={element.stroke?.width || 2}
        />
      )

    default:
      const shapeData = getShapeData(shapeType)
      if (shapeData?.pathData) {
        return (
          <path
            d={shapeData.pathData}
            fill={fill}
            stroke={element.stroke?.color}
            strokeWidth={element.stroke?.width}
            transform={`scale(${width / 100}, ${height / 100})`}
          />
        )
      }
      return (
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={fill}
          stroke={element.stroke?.color}
          strokeWidth={element.stroke?.width}
        />
      )
  }
}

const ShapeElementRenderer: React.FC<ElementRendererProps<ShapeElementType>> = ({
  element,
  isSelected,
  onMouseDown,
  onDoubleClick,
}) => {
  const paint = fillToSvgPaint(element.fill, element.id)

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${element.width} ${element.height}`}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      style={{ cursor: isSelected ? 'move' : 'pointer', display: 'block' }}
    >
      {paint.defs && <g dangerouslySetInnerHTML={{ __html: paint.defs }} />}
      {renderShapeContent(element, paint.fill)}
    </svg>
  )
}

const ShapeElementPropertyPanel: React.FC<PropertyPanelProps<ShapeElementType>> = ({ element, onChange }) => {
  const handleChange = <K extends keyof ShapeElementType>(key: K, value: ShapeElementType[K]) => {
    onChange({ ...element, [key]: value, updatedAt: Date.now() })
  }

  const handleFillChange = (fill: Fill) => {
    handleChange('fill', fill)
  }

  const handleStrokeChange = (stroke: Stroke) => {
    handleChange('stroke', stroke)
  }

  const handleShapeTypeChange = (shapeType: ShapeType) => {
    const shapeData = getShapeData(shapeType)
    onChange({
      ...element,
      shapeType,
      pathData: shapeData?.pathData,
      updatedAt: Date.now(),
    })
  }

  const shapeTypeLabels: Record<ShapeType, string> = {
    rect: '矩形',
    circle: '圆形',
    ellipse: '椭圆',
    triangle: '三角形',
    diamond: '菱形',
    pentagon: '五边形',
    hexagon: '六边形',
    star: '星形',
    heart: '心形',
    arrow: '箭头',
    line: '直线',
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">形状类型</label>
        <div className="grid grid-cols-4 gap-2">
          {shapes.map((shape) => (
            <button
              key={shape.type}
              onClick={() => handleShapeTypeChange(shape.type)}
              className={`p-2 rounded-md border-2 transition-all ${
                element.shapeType === shape.type
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              title={shapeTypeLabels[shape.type]}
            >
              <svg viewBox="0 0 100 100" className="w-full h-8">
                <path
                  d={shape.pathData}
                  fill={shape.defaultFill.type === 'solid' ? shape.defaultFill.color : '#3b82f6'}
                />
              </svg>
              <div className="text-xs text-gray-600 mt-1">{shapeTypeLabels[shape.type]}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">填充颜色</label>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            value={element.fill.type === 'solid' ? element.fill.color : '#3b82f6'}
            onChange={(e) => handleFillChange({ type: 'solid', color: e.target.value })}
            className="w-10 h-10 rounded cursor-pointer"
          />
          <select
            value={element.fill.type}
            onChange={(e) => {
              if (e.target.value === 'solid') {
                handleFillChange({ type: 'solid', color: '#3b82f6' })
              } else if (e.target.value === 'linear') {
                handleFillChange({
                  type: 'linear',
                  angle: 0,
                  stops: [
                    { color: '#3b82f6', offset: 0 },
                    { color: '#8b5cf6', offset: 1 },
                  ],
                })
              } else if (e.target.value === 'radial') {
                handleFillChange({
                  type: 'radial',
                  cx: 0.5,
                  cy: 0.5,
                  r: 0.5,
                  stops: [
                    { color: '#3b82f6', offset: 0 },
                    { color: '#8b5cf6', offset: 1 },
                  ],
                })
              }
            }}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="solid">纯色</option>
            <option value="linear">线性渐变</option>
            <option value="radial">径向渐变</option>
          </select>
        </div>
      </div>

      {element.fill.type !== 'solid' && (
        <div className="ml-4 space-y-2">
          <label className="block text-sm font-medium text-gray-700">渐变色标</label>
          {(element.fill as LinearGradientFill | RadialGradientFill).stops.map((stop, index) => (
            <div key={index} className="flex items-center space-x-2">
              <input
                type="color"
                value={stop.color}
                onChange={(e) => {
                  const gradientFill = element.fill as LinearGradientFill | RadialGradientFill
                  const newStops = [...gradientFill.stops]
                  newStops[index] = { ...stop, color: e.target.value }
                  handleFillChange({ ...gradientFill, stops: newStops })
                }}
                className="w-8 h-8 rounded cursor-pointer"
              />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={stop.offset}
                onChange={(e) => {
                  const gradientFill = element.fill as LinearGradientFill | RadialGradientFill
                  const newStops = [...gradientFill.stops]
                  newStops[index] = { ...stop, offset: parseFloat(e.target.value) }
                  handleFillChange({ ...gradientFill, stops: newStops })
                }}
                className="flex-1"
              />
            </div>
          ))}
          <button
            onClick={() => {
              const gradientFill = element.fill as LinearGradientFill | RadialGradientFill
              const newStops = [...gradientFill.stops, { color: '#888888', offset: 0.5 }]
              handleFillChange({ ...gradientFill, stops: newStops })
            }}
            className="text-sm text-blue-500 hover:text-blue-700"
          >
            + 添加色标
          </button>
        </div>
      )}

      {element.fill.type === 'linear' && (
        <div className="ml-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            角度: {(element.fill as LinearGradientFill).angle}°
          </label>
          <input
            type="range"
            min="0"
            max="360"
            value={(element.fill as LinearGradientFill).angle}
            onChange={(e) => handleFillChange({ ...element.fill as LinearGradientFill, angle: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>
      )}

      {element.fill.type === 'radial' && (
        <div className="ml-4 space-y-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              中心X: {Math.round((element.fill as RadialGradientFill).cx * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={(element.fill as RadialGradientFill).cx}
              onChange={(e) => handleFillChange({ ...element.fill as RadialGradientFill, cx: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              中心Y: {Math.round((element.fill as RadialGradientFill).cy * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={(element.fill as RadialGradientFill).cy}
              onChange={(e) => handleFillChange({ ...element.fill as RadialGradientFill, cy: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              半径: {Math.round((element.fill as RadialGradientFill).r * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={(element.fill as RadialGradientFill).r}
              onChange={(e) => handleFillChange({ ...element.fill as RadialGradientFill, r: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
        </div>
      )}

      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={!!element.stroke}
            onChange={(e) => {
              if (e.target.checked) {
                handleStrokeChange({ width: 2, color: '#000000' })
              } else {
                handleChange('stroke', undefined)
              }
            }}
            className="rounded"
          />
          <span className="text-sm font-medium text-gray-700">描边</span>
        </label>
        {element.stroke && (
          <div className="ml-6 mt-2 space-y-2">
            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={element.stroke.color}
                onChange={(e) => handleStrokeChange({ ...element.stroke, color: e.target.value })}
                className="w-8 h-8 rounded cursor-pointer"
              />
              <div className="flex-1">
                <label className="block text-xs text-gray-600 mb-1">
                  宽度: {element.stroke.width}px
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="20"
                  step="0.5"
                  value={element.stroke.width}
                  onChange={(e) => handleStrokeChange({ ...element.stroke, width: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {element.shapeType === 'rect' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            圆角: {element.borderRadius || 0}px
          </label>
          <input
            type="range"
            min="0"
            max={Math.min(element.width, element.height) / 2}
            value={element.borderRadius || 0}
            onChange={(e) => handleChange('borderRadius', parseInt(e.target.value))}
            className="w-full"
          />
        </div>
      )}
    </div>
  )
}

registerElement<ShapeElementType>({
  type: 'shape',
  name: '形状',
  icon: <Shapes size={20} />,
  renderer: ShapeElementRenderer,
  propertyPanel: ShapeElementPropertyPanel,
  create: (x, y, width, height) => {
    const shapeData = getShapeData('rect')
    return {
      id: generateId(),
      type: 'shape',
      name: '形状',
      x,
      y,
      width,
      height,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      flippedX: false,
      flippedY: false,
      zIndex: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      shapeType: 'rect',
      fill: shapeData?.defaultFill || { type: 'solid', color: '#3b82f6' },
      pathData: shapeData?.pathData,
    }
  },
  toSVG: (element) => {
    const paint = fillToSvgPaint(element.fill, element.id)
    const strokeAttrs = element.stroke
      ? `stroke="${element.stroke.color}" stroke-width="${element.stroke.width}"`
      : ''

    let shapeContent = ''

    switch (element.shapeType) {
      case 'rect':
        shapeContent = `<rect x="0" y="0" width="${element.width}" height="${element.height}" rx="${element.borderRadius || 0}" ry="${element.borderRadius || 0}" fill="${paint.fill}" ${strokeAttrs} />`
        break
      case 'circle':
        shapeContent = `<circle cx="${element.width / 2}" cy="${element.height / 2}" r="${Math.min(element.width, element.height) / 2}" fill="${paint.fill}" ${strokeAttrs} />`
        break
      case 'ellipse':
        shapeContent = `<ellipse cx="${element.width / 2}" cy="${element.height / 2}" rx="${element.width / 2}" ry="${element.height / 2}" fill="${paint.fill}" ${strokeAttrs} />`
        break
      case 'triangle':
        shapeContent = `<polygon points="${element.width / 2},0 ${element.width},${element.height} 0,${element.height}" fill="${paint.fill}" ${strokeAttrs} />`
        break
      case 'diamond':
        shapeContent = `<polygon points="${element.width / 2},0 ${element.width},${element.height / 2} ${element.width / 2},${element.height} 0,${element.height / 2}" fill="${paint.fill}" ${strokeAttrs} />`
        break
      case 'line':
        shapeContent = `<line x1="0" y1="${element.height / 2}" x2="${element.width}" y2="${element.height / 2}" ${strokeAttrs || `stroke="${paint.fill}" stroke-width="2"`} />`
        break
      default:
        const shapeData = getShapeData(element.shapeType)
        if (shapeData?.pathData) {
          shapeContent = `<path d="${shapeData.pathData}" fill="${paint.fill}" ${strokeAttrs} transform="scale(${element.width / 100}, ${element.height / 100})" />`
        }
        break
    }

    return `
      ${paint.defs || ''}
      ${shapeContent}
    `.trim()
  },
  defaultSize: { width: 100, height: 100 },
  supportsRotation: true,
  supportsResize: true,
  minSize: { width: 20, height: 20 },
})
