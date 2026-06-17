import React, { useCallback } from 'react'
import { Type, Image, Shapes, QrCode, Layout } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useElementStore } from '@/stores'
import { generateId } from '@/utils'
import { DEFAULT_FONTS } from '@/constants'
import type { ElementType, TextElement, ImageElement, ShapeElement, IconElement, QRCodeElement, Fill, SolidFill } from '@/types'
import { shapes } from '@/data/shapes'

interface ElementCard {
  type: ElementType
  label: string
  icon: React.ReactNode
  color: string
  description: string
}

const solidFill = (color: string): SolidFill => ({ type: 'solid', color })

const ElementsTab: React.FC = () => {
  const { addElement } = useElementStore()

  const elementCards: ElementCard[] = [
    {
      type: 'text',
      label: '文字',
      icon: <Type className="w-6 h-6" />,
      color: 'bg-blue-100 text-blue-600',
      description: '添加可编辑的文本内容',
    },
    {
      type: 'image',
      label: '图片',
      icon: <Image className="w-6 h-6" />,
      color: 'bg-green-100 text-green-600',
      description: '上传或选择图片素材',
    },
    {
      type: 'shape',
      label: '形状',
      icon: <Shapes className="w-6 h-6" />,
      color: 'bg-purple-100 text-purple-600',
      description: '矩形、圆形、多边形等',
    },
    {
      type: 'icon',
      label: '图标',
      icon: <Layout className="w-6 h-6" />,
      color: 'bg-orange-100 text-orange-600',
      description: '海量矢量图标库',
    },
    {
      type: 'qrcode',
      label: '二维码',
      icon: <QrCode className="w-6 h-6" />,
      color: 'bg-cyan-100 text-cyan-600',
      description: '生成自定义二维码',
    },
    {
      type: 'background',
      label: '背景',
      icon: <Layout className="w-6 h-6" />,
      color: 'bg-pink-100 text-pink-600',
      description: '纯色、渐变或图片背景',
    },
  ]

  const handleDragStart = useCallback(
    (e: React.DragEvent, elementType: ElementType) => {
      e.dataTransfer.setData('application/json', JSON.stringify({ elementType }))
      e.dataTransfer.effectAllowed = 'copy'
    },
    []
  )

  const handleAddElement = useCallback(
    (type: ElementType) => {
      if (type === 'text') {
        addElement({
          type: 'text',
          name: '文字',
          x: 100,
          y: 100,
          width: 200,
          height: 50,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flippedX: false,
          flippedY: false,
          content: '双击编辑文字',
          fontFamily: DEFAULT_FONTS[0],
          fontSize: 24,
          fontWeight: 400,
          fontStyle: 'normal',
          textAlign: 'left',
          verticalAlign: 'middle',
          lineHeight: 1.4,
          letterSpacing: 0,
          fill: solidFill('#1F2937'),
        } as Omit<TextElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>)
      } else if (type === 'image') {
        addElement({
          type: 'image',
          name: '图片',
          x: 100,
          y: 100,
          width: 200,
          height: 200,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flippedX: false,
          flippedY: false,
          src: '',
          filters: {
            brightness: 100,
            contrast: 100,
            saturate: 100,
            grayscale: 0,
            sepia: 0,
            hueRotate: 0,
            blur: 0,
          },
          objectFit: 'cover',
          isPlaceholder: true,
          placeholderRatio: 1,
        } as Omit<ImageElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>)
      } else if (type === 'shape') {
        const shapeData = shapes[0]
        addElement({
          type: 'shape',
          name: '矩形',
          x: 100,
          y: 100,
          width: 100,
          height: 100,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flippedX: false,
          flippedY: false,
          shapeType: 'rect',
          fill: shapeData.defaultFill,
          pathData: shapeData.pathData,
        } as Omit<ShapeElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>)
      } else if (type === 'icon') {
        addElement({
          type: 'icon',
          name: '图标',
          x: 100,
          y: 100,
          width: 50,
          height: 50,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flippedX: false,
          flippedY: false,
          iconName: 'Star',
          iconSet: 'lucide',
          fill: solidFill('#3B82F6'),
        } as Omit<IconElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>)
      } else if (type === 'qrcode') {
        addElement({
          type: 'qrcode',
          name: '二维码',
          x: 100,
          y: 100,
          width: 150,
          height: 150,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flippedX: false,
          flippedY: false,
          content: 'https://example.com',
          foregroundColor: '#000000',
          backgroundColor: '#FFFFFF',
          errorCorrectionLevel: 'M',
          margin: 2,
          dotScale: 1,
        } as Omit<QRCodeElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>)
      }
    },
    [addElement]
  )

  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">元素库</h3>
      <div className="grid grid-cols-2 gap-3">
        {elementCards.map((card) => (
          <div
            key={card.type}
            draggable
            onDragStart={(e) => handleDragStart(e, card.type)}
            onClick={() => handleAddElement(card.type)}
            className={cn(
              'flex flex-col items-center p-4 border border-gray-200 rounded-xl cursor-grab hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 group',
              'active:cursor-grabbing active:scale-95'
            )}
          >
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform',
                card.color
              )}
            >
              {card.icon}
            </div>
            <span className="text-sm font-medium text-gray-900">{card.label}</span>
            <span className="text-xs text-gray-500 text-center mt-1">{card.description}</span>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">常用形状</h3>
        <div className="grid grid-cols-5 gap-2">
          {shapes.slice(0, 10).map((shape) => (
            <button
              key={shape.type}
              onClick={() => {
                addElement({
                  type: 'shape',
                  name: shape.type,
                  x: 100,
                  y: 100,
                  width: 80,
                  height: 80,
                  rotation: 0,
                  opacity: 1,
                  visible: true,
                  locked: false,
                  flippedX: false,
                  flippedY: false,
                  shapeType: shape.type,
                  fill: shape.defaultFill,
                  pathData: shape.pathData,
                } as Omit<ShapeElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>)
              }}
              className="aspect-square p-2 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
              title={shape.type}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <path
                  d={shape.pathData}
                  fill={shape.defaultFill.type === 'solid' ? shape.defaultFill.color : '#3B82F6'}
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ElementsTab
