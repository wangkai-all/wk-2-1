import React, { useState, useRef, useEffect } from 'react'
import { Type } from 'lucide-react'
import type { TextElement as TextElementType, Fill, Stroke, TextShadow, FontWeight, LinearGradientFill, RadialGradientFill } from '@/types'
import { registerElement, type ElementRendererProps, type PropertyPanelProps } from './registry'
import { generateId } from '@/utils'
import { DEFAULT_FONTS } from '@/constants'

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

const TextElementRenderer: React.FC<ElementRendererProps<TextElementType>> = ({
  element,
  isSelected,
  onMouseDown,
  onDoubleClick,
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(element.content)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setEditContent(element.content)
  }, [element.content])

  useEffect(() => {
    if (isEditing && textRef.current) {
      textRef.current.focus()
      const range = document.createRange()
      range.selectNodeContents(textRef.current)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }, [isEditing])

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
    onDoubleClick(e)
  }

  const handleBlur = () => {
    setIsEditing(false)
    if (editContent !== element.content) {
      const event = new CustomEvent('element-update', {
        detail: { ...element, content: editContent, updatedAt: Date.now() }
      })
      window.dispatchEvent(event)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsEditing(false)
    }
  }

  const paint = fillToSvgPaint(element.fill, element.id)

  const textAnchor = element.textAlign === 'center' ? 'middle' : element.textAlign === 'right' ? 'end' : 'start'
  const x = element.textAlign === 'center' ? '50%' : element.textAlign === 'right' ? '100%' : 0

  const textStyle: React.CSSProperties = {
    fontFamily: element.fontFamily,
    fontSize: element.fontSize,
    fontWeight: element.fontWeight,
    fontStyle: element.fontStyle,
    lineHeight: element.lineHeight,
    letterSpacing: element.letterSpacing,
    textAlign: element.textAlign,
    fill: paint.fill,
  }

  if (element.stroke) {
    textStyle.stroke = element.stroke.color
    textStyle.strokeWidth = element.stroke.width
  }

  if (element.textShadow) {
    textStyle.textShadow = `${element.textShadow.x}px ${element.textShadow.y}px ${element.textShadow.blur}px ${element.textShadow.color}`
  }

  if (isEditing) {
    return (
      <div
        ref={textRef}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        style={{
          width: '100%',
          height: '100%',
          outline: 'none',
          ...textStyle,
          color: element.fill.type === 'solid' ? element.fill.color : 'inherit',
        }}
      >
        {element.content}
      </div>
    )
  }

  return (
    <svg
      width="100%"
      height="100%"
      onMouseDown={onMouseDown}
      onDoubleClick={handleDoubleClick}
      style={{ cursor: isSelected ? 'move' : 'pointer', display: 'block' }}
    >
      {paint.defs && <g dangerouslySetInnerHTML={{ __html: paint.defs }} />}
      <text
        x={x}
        y="50%"
        dominantBaseline="middle"
        textAnchor={textAnchor}
        style={textStyle}
      >
        {element.content}
      </text>
    </svg>
  )
}

const TextElementPropertyPanel: React.FC<PropertyPanelProps<TextElementType>> = ({ element, onChange }) => {
  const handleChange = <K extends keyof TextElementType>(key: K, value: TextElementType[K]) => {
    onChange({ ...element, [key]: value, updatedAt: Date.now() })
  }

  const handleFillChange = (fill: Fill) => {
    handleChange('fill', fill)
  }

  const handleStrokeChange = (stroke: Stroke) => {
    handleChange('stroke', stroke)
  }

  const handleTextShadowChange = (textShadow: TextShadow) => {
    handleChange('textShadow', textShadow)
  }

  const fontWeights: { value: FontWeight; label: string }[] = [
    { value: 100, label: '细' },
    { value: 300, label: '轻' },
    { value: 400, label: '常规' },
    { value: 500, label: '中等' },
    { value: 600, label: '半粗' },
    { value: 700, label: '粗' },
    { value: 800, label: '特粗' },
    { value: 900, label: '极粗' },
  ]

  return (
    <div className="space-y-4 p-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
        <textarea
          value={element.content}
          onChange={(e) => handleChange('content', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">字体</label>
        <select
          value={element.fontFamily}
          onChange={(e) => handleChange('fontFamily', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {DEFAULT_FONTS.map((font) => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          字号: {element.fontSize}px
        </label>
        <input
          type="range"
          min="10"
          max="200"
          value={element.fontSize}
          onChange={(e) => handleChange('fontSize', parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">字重</label>
          <select
            value={element.fontWeight}
            onChange={(e) => handleChange('fontWeight', parseInt(e.target.value) as FontWeight)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {fontWeights.map((fw) => (
              <option key={fw.value} value={fw.value}>{fw.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">斜体</label>
          <label className="flex items-center space-x-2 mt-2">
            <input
              type="checkbox"
              checked={element.fontStyle === 'italic'}
              onChange={(e) => handleChange('fontStyle', e.target.checked ? 'italic' : 'normal')}
              className="rounded"
            />
            <span className="text-sm">启用斜体</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">对齐方式</label>
        <div className="flex space-x-2">
          {(['left', 'center', 'right'] as const).map((align) => (
            <button
              key={align}
              onClick={() => handleChange('textAlign', align)}
              className={`flex-1 py-2 px-3 rounded-md border ${
                element.textAlign === align
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {align === 'left' ? '左' : align === 'center' ? '中' : '右'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          行高: {element.lineHeight}
        </label>
        <input
          type="range"
          min="0.5"
          max="3"
          step="0.1"
          value={element.lineHeight}
          onChange={(e) => handleChange('lineHeight', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          字距: {element.letterSpacing}px
        </label>
        <input
          type="range"
          min="-5"
          max="20"
          step="0.5"
          value={element.letterSpacing}
          onChange={(e) => handleChange('letterSpacing', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">填充颜色</label>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            value={element.fill.type === 'solid' ? element.fill.color : '#000000'}
            onChange={(e) => handleFillChange({ type: 'solid', color: e.target.value })}
            className="w-10 h-10 rounded cursor-pointer"
          />
          <select
            value={element.fill.type}
            onChange={(e) => {
              if (e.target.value === 'solid') {
                handleFillChange({ type: 'solid', color: '#000000' })
              } else if (e.target.value === 'linear') {
                handleFillChange({
                  type: 'linear',
                  angle: 0,
                  stops: [
                    { color: '#000000', offset: 0 },
                    { color: '#ffffff', offset: 1 },
                  ],
                })
              } else if (e.target.value === 'radial') {
                handleFillChange({
                  type: 'radial',
                  cx: 0.5,
                  cy: 0.5,
                  r: 0.5,
                  stops: [
                    { color: '#000000', offset: 0 },
                    { color: '#ffffff', offset: 1 },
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
                handleStrokeChange({ width: 1, color: '#000000' })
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
                  max="10"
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

      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={!!element.textShadow}
            onChange={(e) => {
              if (e.target.checked) {
                handleTextShadowChange({ x: 2, y: 2, blur: 4, color: 'rgba(0,0,0,0.5)' })
              } else {
                handleChange('textShadow', undefined)
              }
            }}
            className="rounded"
          />
          <span className="text-sm font-medium text-gray-700">文字阴影</span>
        </label>
        {element.textShadow && (
          <div className="ml-6 mt-2 space-y-2">
            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={element.textShadow.color}
                onChange={(e) => handleTextShadowChange({ ...element.textShadow, color: e.target.value })}
                className="w-8 h-8 rounded cursor-pointer"
              />
              <div className="flex-1 grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs text-gray-600">X: {element.textShadow.x}px</label>
                  <input
                    type="range"
                    min="-20"
                    max="20"
                    value={element.textShadow.x}
                    onChange={(e) => handleTextShadowChange({ ...element.textShadow, x: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600">Y: {element.textShadow.y}px</label>
                  <input
                    type="range"
                    min="-20"
                    max="20"
                    value={element.textShadow.y}
                    onChange={(e) => handleTextShadowChange({ ...element.textShadow, y: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600">模糊: {element.textShadow.blur}px</label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={element.textShadow.blur}
                    onChange={(e) => handleTextShadowChange({ ...element.textShadow, blur: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

registerElement<TextElementType>({
  type: 'text',
  name: '文本',
  icon: <Type size={20} />,
  renderer: TextElementRenderer,
  propertyPanel: TextElementPropertyPanel,
  create: (x, y, width, height) => ({
    id: generateId(),
    type: 'text',
    name: '文本',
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
    content: '双击编辑文本',
    fontFamily: 'Inter',
    fontSize: 16,
    fontWeight: 400,
    fontStyle: 'normal',
    textAlign: 'left',
    verticalAlign: 'top',
    lineHeight: 1.5,
    letterSpacing: 0,
    fill: { type: 'solid', color: '#000000' },
  }),
  getTextContent: (element) => element.content,
  toSVG: (element) => {
    const paint = fillToSvgPaint(element.fill, element.id)
    const textAnchor = element.textAlign === 'center' ? 'middle' : element.textAlign === 'right' ? 'end' : 'start'
    const x = element.textAlign === 'center' ? '50%' : element.textAlign === 'right' ? '100%' : 0

    let strokeAttrs = ''
    if (element.stroke) {
      strokeAttrs = `stroke="${element.stroke.color}" stroke-width="${element.stroke.width}"`
    }

    let textShadowAttr = ''
    if (element.textShadow) {
      textShadowAttr = `text-shadow="${element.textShadow.x}px ${element.textShadow.y}px ${element.textShadow.blur}px ${element.textShadow.color}"`
    }

    return `
      ${paint.defs || ''}
      <text
        x="${x}"
        y="50%"
        dominant-baseline="middle"
        text-anchor="${textAnchor}"
        font-family="${element.fontFamily}"
        font-size="${element.fontSize}"
        font-weight="${element.fontWeight}"
        font-style="${element.fontStyle}"
        line-height="${element.lineHeight}"
        letter-spacing="${element.letterSpacing}px"
        fill="${paint.fill}"
        ${strokeAttrs}
        ${textShadowAttr}
      >
        ${element.content}
      </text>
    `.trim()
  },
  defaultSize: { width: 200, height: 50 },
  supportsRotation: true,
  supportsResize: true,
  minSize: { width: 50, height: 30 },
})
