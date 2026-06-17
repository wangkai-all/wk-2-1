import React, { useState } from 'react'
import {
  Star, Heart, Home, User, Settings, Mail, Phone, MapPin,
  Search, Plus, Minus, Check, X, Edit, Trash2, Download,
  Upload, Share, Copy, Lock, Unlock, Eye, EyeOff, Sun, Moon,
  Bell, Calendar, Clock, Camera, Image, Music, Video, File,
  Folder, Bookmark, Tag, ShoppingCart, CreditCard, Send,
  ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ChevronLeft,
  ChevronRight, ChevronUp, ChevronDown, Menu, MoreVertical,
  MoreHorizontal, Filter, Grid, List, Layout,
} from 'lucide-react'
import type { IconElement as IconElementType, Fill, Stroke, LinearGradientFill, RadialGradientFill } from '@/types'
import { registerElement, type ElementRendererProps, type PropertyPanelProps } from './registry'
import { generateId } from '@/utils'

const iconMap: Record<string, React.FC<any>> = {
  Star, Heart, Home, User, Settings, Mail, Phone, MapPin,
  Search, Plus, Minus, Check, X, Edit, Trash2, Download,
  Upload, Share, Copy, Lock, Unlock, Eye, EyeOff, Sun, Moon,
  Bell, Calendar, Clock, Camera, Image, Music, Video, File,
  Folder, Bookmark, Tag, ShoppingCart, CreditCard, Send,
  ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ChevronLeft,
  ChevronRight, ChevronUp, ChevronDown, Menu, MoreVertical,
  MoreHorizontal, Filter, Grid, List, Layout,
}

const iconNames = Object.keys(iconMap)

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

const IconElementRenderer: React.FC<ElementRendererProps<IconElementType>> = ({
  element,
  isSelected,
  onMouseDown,
  onDoubleClick,
}) => {
  const paint = fillToSvgPaint(element.fill, element.id)
  const IconComponent = iconMap[element.iconName] || Star

  const iconColor = element.fill.type === 'solid' ? element.fill.color : '#000000'
  const strokeColor = element.stroke?.color
  const strokeWidth = element.stroke?.width

  return (
    <svg
      width="100%"
      height="100%"
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      style={{ cursor: isSelected ? 'move' : 'pointer', display: 'block' }}
    >
      {paint.defs && <g dangerouslySetInnerHTML={{ __html: paint.defs }} />}
      <foreignObject width="100%" height="100%">
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: paint.fill,
          }}
        >
          <IconComponent
            size={Math.min(element.width, element.height) * 0.8}
            color={iconColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill={paint.fill !== 'none' ? paint.fill : undefined}
          />
        </div>
      </foreignObject>
    </svg>
  )
}

const IconElementPropertyPanel: React.FC<PropertyPanelProps<IconElementType>> = ({ element, onChange }) => {
  const [showPicker, setShowPicker] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const handleChange = <K extends keyof IconElementType>(key: K, value: IconElementType[K]) => {
    onChange({ ...element, [key]: value, updatedAt: Date.now() })
  }

  const handleFillChange = (fill: Fill) => {
    handleChange('fill', fill)
  }

  const handleStrokeChange = (stroke: Stroke) => {
    handleChange('stroke', stroke)
  }

  const handleIconSelect = (iconName: string) => {
    handleChange('iconName', iconName)
    setShowPicker(false)
  }

  const filteredIcons = iconNames.filter((name) =>
    name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const SelectedIcon = iconMap[element.iconName] || Star

  return (
    <div className="space-y-4 p-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">图标</label>
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="w-full p-3 border border-gray-300 rounded-md flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-2">
            <SelectedIcon size={20} />
            <span>{element.iconName}</span>
          </div>
          <span className="text-gray-400">▼</span>
        </button>

        {showPicker && (
          <div className="mt-2 p-2 border border-gray-200 rounded-md bg-white max-h-60 overflow-y-auto">
            <input
              type="text"
              placeholder="搜索图标..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 mb-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="grid grid-cols-6 gap-1">
              {filteredIcons.map((iconName) => {
                const Icon = iconMap[iconName]
                return (
                  <button
                    key={iconName}
                    onClick={() => handleIconSelect(iconName)}
                    className={`p-2 rounded-md flex items-center justify-center transition-colors ${
                      element.iconName === iconName
                        ? 'bg-blue-100 text-blue-600'
                        : 'hover:bg-gray-100'
                    }`}
                    title={iconName}
                  >
                    <Icon size={20} />
                  </button>
                )
              })}
            </div>
          </div>
        )}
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
                    { color: '#666666', offset: 1 },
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
                    { color: '#666666', offset: 1 },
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
    </div>
  )
}

registerElement<IconElementType>({
  type: 'icon',
  name: '图标',
  icon: <Star size={20} />,
  renderer: IconElementRenderer,
  propertyPanel: IconElementPropertyPanel,
  create: (x, y, width, height) => ({
    id: generateId(),
    type: 'icon',
    name: '图标',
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
    iconName: 'Star',
    iconSet: 'lucide',
    fill: { type: 'solid', color: '#000000' },
  }),
  toSVG: (element) => {
    const paint = fillToSvgPaint(element.fill, element.id)
    const IconComponent = iconMap[element.iconName] || Star
    const iconSize = Math.min(element.width, element.height) * 0.8
    const offsetX = (element.width - iconSize) / 2
    const offsetY = (element.height - iconSize) / 2

    const strokeAttrs = element.stroke
      ? `stroke="${element.stroke.color}" stroke-width="${element.stroke.width}"`
      : ''

    return `
      ${paint.defs || ''}
      <g transform="translate(${offsetX}, ${offsetY})">
        <svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="${paint.fill}" ${strokeAttrs}>
          ${renderIconPath(element.iconName)}
        </svg>
      </g>
    `.trim()
  },
  defaultSize: { width: 50, height: 50 },
  supportsRotation: true,
  supportsResize: true,
  minSize: { width: 20, height: 20 },
})

function renderIconPath(iconName: string): string {
  const iconPaths: Record<string, string> = {
    Star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />',
    Heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />',
    Home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />',
    User: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />',
    Settings: '<circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />',
    Mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />',
    Phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />',
    MapPin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />',
  }

  return iconPaths[iconName] || '<circle cx="12" cy="12" r="10" />'
}
