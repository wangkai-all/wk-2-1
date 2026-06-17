import React, { useRef } from 'react'
import { Palette } from 'lucide-react'
import type { BackgroundElement as BackgroundElementType, Fill, Pattern, LinearGradientFill, RadialGradientFill } from '@/types'
import { registerElement, type ElementRendererProps, type PropertyPanelProps } from './registry'
import { generateId } from '@/utils'

type BackgroundType = 'solid' | 'gradient' | 'image' | 'pattern'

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

const getBackgroundType = (element: BackgroundElementType): BackgroundType => {
  if (element.image) return 'image'
  if (element.pattern) return 'pattern'
  return element.fill.type === 'solid' ? 'solid' : 'gradient'
}

const renderPattern = (pattern: Pattern, patternId: string): string => {
  const size = pattern.size || 10
  const opacity = pattern.opacity !== undefined ? pattern.opacity : 0.5

  switch (pattern.type) {
    case 'dots':
      return `
        <pattern id="${patternId}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
          <circle cx="${size / 2}" cy="${size / 2}" r="${size / 4}" fill="${pattern.color}" opacity="${opacity}" />
        </pattern>
      `
    case 'grid':
      return `
        <pattern id="${patternId}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
          <path d="M ${size} 0 L 0 0 0 ${size}" fill="none" stroke="${pattern.color}" stroke-width="1" opacity="${opacity}" />
        </pattern>
      `
    case 'lines':
      return `
        <pattern id="${patternId}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
          <line x1="0" y1="0" x2="${size}" y2="0" stroke="${pattern.color}" stroke-width="1" opacity="${opacity}" />
        </pattern>
      `
    case 'diagonal':
      return `
        <pattern id="${patternId}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="${size}" stroke="${pattern.color}" stroke-width="1" opacity="${opacity}" />
        </pattern>
      `
    default:
      return ''
  }
}

const BackgroundElementRenderer: React.FC<ElementRendererProps<BackgroundElementType>> = ({
  element,
  isSelected,
  onMouseDown,
  onDoubleClick,
}) => {
  const paint = fillToSvgPaint(element.fill, element.id)
  const patternId = `pattern-${element.id}`

  const backgroundType = getBackgroundType(element)

  const filterStyle = element.blur && element.blur > 0
    ? `filter: blur(${element.blur}px);`
    : ''

  return (
    <svg
      width="100%"
      height="100%"
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      style={{ cursor: isSelected ? 'move' : 'pointer', display: 'block' }}
      viewBox={`0 0 ${element.width} ${element.height}`}
    >
      <defs>
        {paint.defs && <g dangerouslySetInnerHTML={{ __html: paint.defs }} />}
        {element.pattern && (
          <g dangerouslySetInnerHTML={{ __html: renderPattern(element.pattern, patternId) }} />
        )}
      </defs>

      <rect
        x="0"
        y="0"
        width={element.width}
        height={element.height}
        fill={paint.fill}
        style={filterStyle ? { filter: `blur(${element.blur}px)` } : undefined}
      />

      {backgroundType === 'image' && element.image && (
        <image
          href={element.image}
          width={element.width}
          height={element.height}
          preserveAspectRatio="xMidYMid slice"
          style={{ opacity: element.imageOpacity ?? 1 }}
        />
      )}

      {backgroundType === 'pattern' && element.pattern && (
        <rect
          x="0"
          y="0"
          width={element.width}
          height={element.height}
          fill={`url(#${patternId})`}
        />
      )}
    </svg>
  )
}

const BackgroundElementPropertyPanel: React.FC<PropertyPanelProps<BackgroundElementType>> = ({ element, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const backgroundType = getBackgroundType(element)

  const handleChange = <K extends keyof BackgroundElementType>(key: K, value: BackgroundElementType[K]) => {
    onChange({ ...element, [key]: value, updatedAt: Date.now() })
  }

  const handleFillChange = (fill: Fill) => {
    onChange({ ...element, fill, image: undefined, pattern: undefined, updatedAt: Date.now() })
  }

  const handleBackgroundTypeChange = (type: BackgroundType) => {
    const newElement = { ...element, updatedAt: Date.now() }

    if (type === 'solid') {
      newElement.fill = { type: 'solid', color: '#ffffff' }
      newElement.image = undefined
      newElement.pattern = undefined
    } else if (type === 'gradient') {
      newElement.fill = {
        type: 'linear',
        angle: 0,
        stops: [
          { color: '#ffffff', offset: 0 },
          { color: '#f3f4f6', offset: 1 },
        ],
      }
      newElement.image = undefined
      newElement.pattern = undefined
    } else if (type === 'image') {
      newElement.image = element.image || ''
      newElement.imageOpacity = element.imageOpacity ?? 1
      newElement.pattern = undefined
    } else if (type === 'pattern') {
      newElement.pattern = element.pattern || {
        type: 'dots',
        color: '#e5e7eb',
        size: 20,
        opacity: 0.5,
      }
      newElement.image = undefined
    }

    onChange(newElement)
  }

  const handlePatternChange = (pattern: Partial<Pattern>) => {
    handleChange('pattern', { ...element.pattern!, ...pattern })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const src = event.target?.result as string
        onChange({ ...element, image: src, imageOpacity: element.imageOpacity ?? 1, updatedAt: Date.now() })
      }
      reader.readAsDataURL(file)
    }
  }

  const backgroundTypes: { value: BackgroundType; label: string }[] = [
    { value: 'solid', label: '纯色' },
    { value: 'gradient', label: '渐变' },
    { value: 'image', label: '图片' },
    { value: 'pattern', label: '图案' },
  ]

  const patternTypes: { value: Pattern['type']; label: string }[] = [
    { value: 'dots', label: '圆点' },
    { value: 'grid', label: '网格' },
    { value: 'lines', label: '线条' },
    { value: 'diagonal', label: '斜线' },
  ]

  return (
    <div className="space-y-4 p-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">背景类型</label>
        <div className="grid grid-cols-4 gap-2">
          {backgroundTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => handleBackgroundTypeChange(type.value)}
              className={`py-2 px-3 rounded-md border-2 text-sm font-medium transition-all ${
                backgroundType === type.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {(backgroundType === 'solid' || backgroundType === 'gradient') && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {backgroundType === 'solid' ? '颜色' : '渐变'}
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={element.fill.type === 'solid' ? element.fill.color : '#ffffff'}
              onChange={(e) => handleFillChange({ type: 'solid', color: e.target.value })}
              className="w-10 h-10 rounded cursor-pointer"
            />
            {backgroundType === 'gradient' && (
              <select
                value={element.fill.type}
                onChange={(e) => {
                  if (e.target.value === 'linear') {
                    handleFillChange({
                      type: 'linear',
                      angle: 0,
                      stops: [
                        { color: '#ffffff', offset: 0 },
                        { color: '#f3f4f6', offset: 1 },
                      ],
                    })
                  } else if (e.target.value === 'radial') {
                    handleFillChange({
                      type: 'radial',
                      cx: 0.5,
                      cy: 0.5,
                      r: 0.5,
                      stops: [
                        { color: '#ffffff', offset: 0 },
                        { color: '#f3f4f6', offset: 1 },
                      ],
                    })
                  }
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="linear">线性渐变</option>
                <option value="radial">径向渐变</option>
              </select>
            )}
          </div>
        </div>
      )}

      {element.fill.type !== 'solid' && (backgroundType === 'gradient') && (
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

      {element.fill.type === 'linear' && backgroundType === 'gradient' && (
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

      {element.fill.type === 'radial' && backgroundType === 'gradient' && (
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

      {backgroundType === 'image' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">背景图片</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex space-x-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-2 px-4 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                上传图片
              </button>
              <button
                onClick={() => handleChange('image', undefined)}
                className="py-2 px-4 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
              >
                清除
              </button>
            </div>
            {element.image && (
              <div className="mt-2">
                <img src={element.image} alt="背景预览" className="w-full h-24 object-cover rounded-md" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              图片透明度: {Math.round((element.imageOpacity ?? 1) * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={element.imageOpacity ?? 1}
              onChange={(e) => handleChange('imageOpacity', parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </>
      )}

      {backgroundType === 'pattern' && element.pattern && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">图案类型</label>
            <div className="grid grid-cols-4 gap-2">
              {patternTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => handlePatternChange({ type: type.value })}
                  className={`py-2 px-2 rounded-md border text-xs font-medium transition-all ${
                    element.pattern!.type === type.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">图案颜色</label>
              <input
                type="color"
                value={element.pattern.color}
                onChange={(e) => handlePatternChange({ color: e.target.value })}
                className="w-full h-10 rounded cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                图案大小: {element.pattern.size}px
              </label>
              <input
                type="range"
                min="5"
                max="50"
                value={element.pattern.size}
                onChange={(e) => handlePatternChange({ size: parseInt(e.target.value) })}
                className="w-full mt-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              图案透明度: {Math.round((element.pattern.opacity ?? 0.5) * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={element.pattern.opacity ?? 0.5}
              onChange={(e) => handlePatternChange({ opacity: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          背景模糊: {element.blur || 0}px
        </label>
        <input
          type="range"
          min="0"
          max="20"
          value={element.blur || 0}
          onChange={(e) => handleChange('blur', parseInt(e.target.value))}
          className="w-full"
        />
      </div>
    </div>
  )
}

registerElement<BackgroundElementType>({
  type: 'background',
  name: '背景',
  icon: <Palette size={20} />,
  renderer: BackgroundElementRenderer,
  propertyPanel: BackgroundElementPropertyPanel,
  create: (x, y, width, height) => ({
    id: generateId(),
    type: 'background',
    name: '背景',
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
    zIndex: -1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    fill: { type: 'solid', color: '#ffffff' },
  }),
  toSVG: (element) => {
    const paint = fillToSvgPaint(element.fill, element.id)
    const patternId = `pattern-${element.id}`
    const backgroundType = getBackgroundType(element)

    let defs = paint.defs || ''
    if (element.pattern) {
      defs += renderPattern(element.pattern, patternId)
    }

    let content = ''

    content += `<rect x="0" y="0" width="${element.width}" height="${element.height}" fill="${paint.fill}"${element.blur ? ` style="filter: blur(${element.blur}px);"` : ''} />`

    if (backgroundType === 'image' && element.image) {
      content += `<image href="${element.image}" width="${element.width}" height="${element.height}" preserveAspectRatio="xMidYMid slice" style="opacity: ${element.imageOpacity ?? 1};" />`
    }

    if (backgroundType === 'pattern' && element.pattern) {
      content += `<rect x="0" y="0" width="${element.width}" height="${element.height}" fill="url(#${patternId})" />`
    }

    return `
      ${defs ? `<defs>${defs}</defs>` : ''}
      ${content}
    `.trim()
  },
  defaultSize: { width: 800, height: 600 },
  supportsRotation: false,
  supportsResize: true,
  minSize: { width: 100, height: 100 },
})
