import React, { useEffect, useState, useRef } from 'react'
import { QrCode } from 'lucide-react'
import QRCodeLib from 'qrcode'
import type { QRCodeElement as QRCodeElementType } from '@/types'
import { registerElement, type ElementRendererProps, type PropertyPanelProps } from './registry'
import { generateId } from '@/utils'

const QRCodeElementRenderer: React.FC<ElementRendererProps<QRCodeElementType>> = ({
  element,
  isSelected,
  onMouseDown,
  onDoubleClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [svgContent, setSvgContent] = useState<string>('')

  useEffect(() => {
    const generateQR = async () => {
      try {
        const content = element.content || 'https://example.com'
        const size = Math.min(element.width, element.height)

        const svg = await QRCodeLib.toString(content, {
          type: 'svg',
          width: size,
          margin: element.margin,
          color: {
            dark: element.foregroundColor,
            light: element.backgroundColor,
          },
          errorCorrectionLevel: element.errorCorrectionLevel,
        })

        setSvgContent(svg)
      } catch (err) {
        console.error('Failed to generate QR code:', err)
      }
    }

    generateQR()
  }, [element.content, element.foregroundColor, element.backgroundColor, element.errorCorrectionLevel, element.margin, element.dotScale, element.width, element.height])

  return (
    <svg
      width="100%"
      height="100%"
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      style={{ cursor: isSelected ? 'move' : 'pointer', display: 'block' }}
      viewBox={`0 0 ${element.width} ${element.height}`}
    >
      <rect
        x="0"
        y="0"
        width={element.width}
        height={element.height}
        fill={element.backgroundColor}
      />
      {svgContent && (
        <g
          dangerouslySetInnerHTML={{ __html: svgContent.replace(/<\?xml[^>]*\?>/, '') }}
          transform={`translate(${(element.width - Math.min(element.width, element.height)) / 2}, ${(element.height - Math.min(element.width, element.height)) / 2}) scale(${element.dotScale})`}
        />
      )}
    </svg>
  )
}

const QRCodeElementPropertyPanel: React.FC<PropertyPanelProps<QRCodeElementType>> = ({ element, onChange }) => {
  const handleChange = <K extends keyof QRCodeElementType>(key: K, value: QRCodeElementType[K]) => {
    onChange({ ...element, [key]: value, updatedAt: Date.now() })
  }

  const errorCorrectionLevels: { value: QRCodeElementType['errorCorrectionLevel']; label: string; description: string }[] = [
    { value: 'L', label: '低 (L)', description: '7% 容错' },
    { value: 'M', label: '中 (M)', description: '15% 容错' },
    { value: 'Q', label: '较高 (Q)', description: '25% 容错' },
    { value: 'H', label: '高 (H)', description: '30% 容错' },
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
          placeholder="输入二维码内容（网址、文本等）"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">前景色</label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={element.foregroundColor}
              onChange={(e) => handleChange('foregroundColor', e.target.value)}
              className="w-10 h-10 rounded cursor-pointer"
            />
            <input
              type="text"
              value={element.foregroundColor}
              onChange={(e) => handleChange('foregroundColor', e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">背景色</label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={element.backgroundColor}
              onChange={(e) => handleChange('backgroundColor', e.target.value)}
              className="w-10 h-10 rounded cursor-pointer"
            />
            <input
              type="text"
              value={element.backgroundColor}
              onChange={(e) => handleChange('backgroundColor', e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">容错等级</label>
        <div className="space-y-1">
          {errorCorrectionLevels.map((level) => (
            <label
              key={level.value}
              className={`flex items-center justify-between p-2 rounded-md border cursor-pointer transition-colors ${
                element.errorCorrectionLevel === level.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="errorCorrectionLevel"
                  value={level.value}
                  checked={element.errorCorrectionLevel === level.value}
                  onChange={() => handleChange('errorCorrectionLevel', level.value)}
                  className="text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm font-medium">{level.label}</span>
              </div>
              <span className="text-xs text-gray-500">{level.description}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          边距: {element.margin}
        </label>
        <input
          type="range"
          min="0"
          max="20"
          value={element.margin}
          onChange={(e) => handleChange('margin', parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          点缩放: {element.dotScale.toFixed(2)}
        </label>
        <input
          type="range"
          min="0.5"
          max="1.5"
          step="0.01"
          value={element.dotScale}
          onChange={(e) => handleChange('dotScale', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="p-3 bg-gray-50 rounded-md">
        <div className="text-xs text-gray-500 space-y-1">
          <p>• 内容可以是网址、电话号码、文本等</p>
          <p>• 容错等级越高，二维码越能容忍损坏</p>
          <p>• 建议使用高对比度的前景色和背景色</p>
        </div>
      </div>
    </div>
  )
}

registerElement<QRCodeElementType>({
  type: 'qrcode',
  name: '二维码',
  icon: <QrCode size={20} />,
  renderer: QRCodeElementRenderer,
  propertyPanel: QRCodeElementPropertyPanel,
  create: (x, y, width, height) => ({
    id: generateId(),
    type: 'qrcode',
    name: '二维码',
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
    content: 'https://example.com',
    foregroundColor: '#000000',
    backgroundColor: '#ffffff',
    errorCorrectionLevel: 'M',
    margin: 4,
    dotScale: 1,
  }),
  toSVG: async (element) => {
    try {
      const content = element.content || 'https://example.com'
      const size = Math.min(element.width, element.height)

      const svg = await QRCodeLib.toString(content, {
        type: 'svg',
        width: size,
        margin: element.margin,
        color: {
          dark: element.foregroundColor,
          light: element.backgroundColor,
        },
        errorCorrectionLevel: element.errorCorrectionLevel,
      })

      const cleanSvg = svg.replace(/<\?xml[^>]*\?>/, '')
      const offsetX = (element.width - size) / 2
      const offsetY = (element.height - size) / 2

      return `
        <rect x="0" y="0" width="${element.width}" height="${element.height}" fill="${element.backgroundColor}" />
        <g transform="translate(${offsetX}, ${offsetY}) scale(${element.dotScale})">
          ${cleanSvg}
        </g>
      `.trim()
    } catch (err) {
      console.error('Failed to generate QR code SVG:', err)
      return ''
    }
  },
  defaultSize: { width: 150, height: 150 },
  supportsRotation: true,
  supportsResize: true,
  minSize: { width: 100, height: 100 },
})
