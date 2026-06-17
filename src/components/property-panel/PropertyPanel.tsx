import React from 'react'
import type { AnyElement, TextElement, ImageElement, ShapeElement, IconElement, QRCodeElement, BackgroundElement } from '@/types'
import { useElementStore } from '@/stores'
import { cn } from '@/lib/utils'
import { Type, Image, Shapes, Layout, QrCode, Palette } from 'lucide-react'
import CommonProperties from './CommonProperties'
import TextProperties from './TextProperties'
import ImageProperties from './ImageProperties'
import ShapeProperties from './ShapeProperties'
import IconProperties from './IconProperties'
import QRCodeProperties from './QRCodeProperties'
import BackgroundProperties from './BackgroundProperties'

interface PropertyPanelProps {
  className?: string
}

const getElementIcon = (type: string) => {
  switch (type) {
    case 'text':
      return <Type className="w-5 h-5" />
    case 'image':
      return <Image className="w-5 h-5" />
    case 'shape':
      return <Shapes className="w-5 h-5" />
    case 'icon':
      return <Layout className="w-5 h-5" />
    case 'qrcode':
      return <QrCode className="w-5 h-5" />
    case 'background':
      return <Palette className="w-5 h-5" />
    default:
      return <Layout className="w-5 h-5" />
  }
}

const getElementColor = (type: string): string => {
  switch (type) {
    case 'text':
      return 'bg-blue-100 text-blue-600'
    case 'image':
      return 'bg-green-100 text-green-600'
    case 'shape':
      return 'bg-purple-100 text-purple-600'
    case 'icon':
      return 'bg-orange-100 text-orange-600'
    case 'qrcode':
      return 'bg-cyan-100 text-cyan-600'
    case 'background':
      return 'bg-pink-100 text-pink-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const getElementTypeName = (type: string): string => {
  switch (type) {
    case 'text':
      return '文字'
    case 'image':
      return '图片'
    case 'shape':
      return '形状'
    case 'icon':
      return '图标'
    case 'qrcode':
      return '二维码'
    case 'background':
      return '背景'
    default:
      return '元素'
  }
}

const PropertyPanel: React.FC<PropertyPanelProps> = ({ className }) => {
  const { elements, selectedIds } = useElementStore()

  const selectedElements = elements.filter((e) => selectedIds.includes(e.id))
  const firstSelected = selectedElements[0]

  const renderTypeSpecificProperties = (element: AnyElement) => {
    switch (element.type) {
      case 'text':
        return <TextProperties element={element as TextElement} />
      case 'image':
        return <ImageProperties element={element as ImageElement} />
      case 'shape':
        return <ShapeProperties element={element as ShapeElement} />
      case 'icon':
        return <IconProperties element={element as IconElement} />
      case 'qrcode':
        return <QRCodeProperties element={element as QRCodeElement} />
      case 'background':
        return <BackgroundProperties element={element as BackgroundElement} />
      default:
        return null
    }
  }

  return (
    <div
      className={cn(
        'w-80 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden',
        className
      )}
    >
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900">属性面板</h3>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {selectedElements.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Layout className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500">选择一个元素以编辑其属性</p>
            <p className="text-xs text-gray-400 mt-1">点击画布上的元素进行选择</p>
          </div>
        ) : selectedElements.length > 1 ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold">{selectedElements.length}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">已选择多个元素</p>
                <p className="text-xs text-gray-500">可调整通用属性</p>
              </div>
            </div>
            <CommonProperties element={selectedElements[0]} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div
                className={cn(
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  getElementColor(firstSelected.type)
                )}
              >
                {getElementIcon(firstSelected.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {firstSelected.name}
                </p>
                <p className="text-xs text-gray-500">
                  {getElementTypeName(firstSelected.type)}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {renderTypeSpecificProperties(firstSelected)}
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-4">通用属性</h4>
              <CommonProperties element={firstSelected} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PropertyPanel
