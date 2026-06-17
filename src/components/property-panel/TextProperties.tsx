import React from 'react'
import type { TextElement, Fill, FontWeight } from '@/types'
import { useElementStore } from '@/stores'
import { DEFAULT_FONTS } from '@/constants'
import { cn } from '@/lib/utils'
import Slider from '../common/Slider'
import Input from '../common/Input'
import ColorPicker from '../common/ColorPicker'
import Select from '../common/Select'
import { AlignLeft, AlignCenter, AlignRight, Bold, Italic } from 'lucide-react'

interface TextPropertiesProps {
  element: TextElement
  className?: string
}

const TextProperties: React.FC<TextPropertiesProps> = ({ element, className }) => {
  const { updateElement } = useElementStore()

  const handleContentChange = (value: string) => {
    updateElement(element.id, { content: value })
  }

  const handleFontFamilyChange = (value: string) => {
    updateElement(element.id, { fontFamily: value })
  }

  const handleFontSizeChange = (value: number) => {
    updateElement(element.id, { fontSize: value })
  }

  const handleFontWeightChange = (value: FontWeight) => {
    updateElement(element.id, { fontWeight: value })
  }

  const handleFontStyleChange = (value: 'normal' | 'italic') => {
    updateElement(element.id, { fontStyle: value })
  }

  const handleTextAlignChange = (value: 'left' | 'center' | 'right') => {
    updateElement(element.id, { textAlign: value })
  }

  const handleFillChange = (fill: Fill) => {
    updateElement(element.id, { fill })
  }

  const handleLineHeightChange = (value: number) => {
    updateElement(element.id, { lineHeight: value })
  }

  const handleLetterSpacingChange = (value: number) => {
    updateElement(element.id, { letterSpacing: value })
  }

  const fontOptions = DEFAULT_FONTS.map((font) => ({
    value: font,
    label: font,
  }))

  const fontWeightOptions = [
    { value: '100', label: '极细' },
    { value: '200', label: '超细' },
    { value: '300', label: '细' },
    { value: '400', label: '常规' },
    { value: '500', label: '中等' },
    { value: '600', label: '半粗' },
    { value: '700', label: '粗' },
    { value: '800', label: '超粗' },
    { value: '900', label: '极粗' },
  ]

  const textAlignOptions = [
    { value: 'left', label: '左对齐', icon: <AlignLeft className="w-4 h-4" /> },
    { value: 'center', label: '居中', icon: <AlignCenter className="w-4 h-4" /> },
    { value: 'right', label: '右对齐', icon: <AlignRight className="w-4 h-4" /> },
  ]

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">文字内容</label>
        <textarea
          value={element.content}
          onChange={(e) => handleContentChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white resize-none"
          rows={3}
        />
      </div>

      <Select
        label="字体"
        value={element.fontFamily}
        onChange={handleFontFamilyChange}
        options={fontOptions}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="字号"
          type="number"
          value={element.fontSize}
          onChange={(e) => handleFontSizeChange(Number(e.target.value))}
        />
        <Select
          label="字重"
          value={String(element.fontWeight)}
          onChange={(value) => handleFontWeightChange(Number(value) as FontWeight)}
          options={fontWeightOptions}
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => handleFontWeightChange(element.fontWeight === 700 ? 400 : 700)}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg border transition-colors',
            element.fontWeight >= 700
              ? 'bg-blue-100 text-blue-600 border-blue-300'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          )}
        >
          <Bold className="w-4 h-4" />
          粗体
        </button>
        <button
          onClick={() => handleFontStyleChange(element.fontStyle === 'italic' ? 'normal' : 'italic')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg border transition-colors',
            element.fontStyle === 'italic'
              ? 'bg-blue-100 text-blue-600 border-blue-300'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          )}
        >
          <Italic className="w-4 h-4" />
          斜体
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">对齐方式</label>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {textAlignOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleTextAlignChange(option.value as 'left' | 'center' | 'right')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                element.textAlign === option.value
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              {option.icon}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">文字颜色</label>
        <ColorPicker value={element.fill} onChange={handleFillChange} />
      </div>

      <Slider
        label="行高"
        value={element.lineHeight}
        onChange={handleLineHeightChange}
        min={0.5}
        max={3}
        step={0.1}
      />

      <Slider
        label="字间距"
        value={element.letterSpacing}
        onChange={handleLetterSpacingChange}
        min={-10}
        max={50}
        step={1}
      />
    </div>
  )
}

export default TextProperties
