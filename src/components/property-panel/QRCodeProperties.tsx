import React from 'react'
import type { QRCodeElement } from '@/types'
import { useElementStore } from '@/stores'
import { cn } from '@/lib/utils'
import Input from '../common/Input'
import ColorPicker from '../common/ColorPicker'
import Select from '../common/Select'
import Slider from '../common/Slider'

interface QRCodePropertiesProps {
  element: QRCodeElement
  className?: string
}

const QRCodeProperties: React.FC<QRCodePropertiesProps> = ({ element, className }) => {
  const { updateElement } = useElementStore()

  const handleContentChange = (value: string) => {
    updateElement(element.id, { content: value })
  }

  const handleForegroundColorChange = (color: string) => {
    updateElement(element.id, { foregroundColor: color })
  }

  const handleBackgroundColorChange = (color: string) => {
    updateElement(element.id, { backgroundColor: color })
  }

  const handleErrorCorrectionChange = (value: 'L' | 'M' | 'Q' | 'H') => {
    updateElement(element.id, { errorCorrectionLevel: value })
  }

  const handleMarginChange = (value: number) => {
    updateElement(element.id, { margin: value })
  }

  const handleDotScaleChange = (value: number) => {
    updateElement(element.id, { dotScale: value })
  }

  const errorCorrectionOptions = [
    { value: 'L', label: '低 (7%)' },
    { value: 'M', label: '中 (15%)' },
    { value: 'Q', label: '较高 (25%)' },
    { value: 'H', label: '高 (30%)' },
  ]

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">二维码预览</h4>
        <div className="aspect-square bg-white rounded-lg p-4 flex items-center justify-center border border-gray-200">
          <div
            className="w-32 h-32 flex items-center justify-center"
            style={{ backgroundColor: element.backgroundColor }}
          >
            <div className="text-xs text-gray-500 text-center">
              <div className="text-4xl mb-2">📱</div>
              二维码预览
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
        <textarea
          value={element.content}
          onChange={(e) => handleContentChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white resize-none"
          rows={3}
          placeholder="输入二维码内容（网址、文本等）"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">前景色</label>
          <ColorPicker
            value={{ type: 'solid', color: element.foregroundColor }}
            onChange={(fill) =>
              fill.type === 'solid' && handleForegroundColorChange(fill.color)
            }
            showGradient={false}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">背景色</label>
          <ColorPicker
            value={{ type: 'solid', color: element.backgroundColor }}
            onChange={(fill) =>
              fill.type === 'solid' && handleBackgroundColorChange(fill.color)
            }
            showGradient={false}
          />
        </div>
      </div>

      <Select
        label="容错级别"
        value={element.errorCorrectionLevel}
        onChange={(value) => handleErrorCorrectionChange(value as 'L' | 'M' | 'Q' | 'H')}
        options={errorCorrectionOptions}
      />

      <Slider
        label="边距"
        value={element.margin}
        onChange={handleMarginChange}
        min={0}
        max={20}
        step={1}
      />

      <Slider
        label="点大小"
        value={element.dotScale}
        onChange={handleDotScaleChange}
        min={0.3}
        max={1}
        step={0.05}
      />
    </div>
  )
}

export default QRCodeProperties
