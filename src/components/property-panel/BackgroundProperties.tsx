import React, { useRef } from 'react'
import type { BackgroundElement, Fill, Pattern } from '@/types'
import { useElementStore } from '@/stores'
import { cn } from '@/lib/utils'
import ColorPicker from '../common/ColorPicker'
import Slider from '../common/Slider'
import Select from '../common/Select'
import Button from '../common/Button'
import { Upload } from 'lucide-react'

interface BackgroundPropertiesProps {
  element: BackgroundElement
  className?: string
}

const BackgroundProperties: React.FC<BackgroundPropertiesProps> = ({ element, className }) => {
  const { updateElement } = useElementStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFillChange = (fill: Fill) => {
    updateElement(element.id, { fill })
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      updateElement(element.id, { image: dataUrl })
    }
    reader.readAsDataURL(file)
  }

  const handleImageOpacityChange = (value: number) => {
    updateElement(element.id, { imageOpacity: value / 100 })
  }

  const handleBlurChange = (value: number) => {
    updateElement(element.id, { blur: value })
  }

  const handlePatternChange = (pattern: Partial<Pattern> | null) => {
    if (pattern === null) {
      updateElement(element.id, { pattern: undefined })
    } else {
      const currentPattern = element.pattern || {
        type: 'dots',
        color: '#000000',
        size: 20,
        opacity: 0.1,
      }
      updateElement(element.id, {
        pattern: { ...currentPattern, ...pattern },
      })
    }
  }

  const patternTypeOptions = [
    { value: 'none', label: '无' },
    { value: 'dots', label: '点阵' },
    { value: 'grid', label: '网格' },
    { value: 'lines', label: '横线' },
    { value: 'diagonal', label: '斜线' },
  ]

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">背景预览</h4>
        <div
          className="aspect-video rounded-lg overflow-hidden border border-gray-200"
          style={{
            backgroundColor: element.fill.type === 'solid' ? element.fill.color : '#ffffff',
          }}
        >
          {element.image && (
            <img
              src={element.image}
              alt="background"
              className="w-full h-full object-cover"
              style={{ opacity: element.imageOpacity ?? 1 }}
            />
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">背景颜色</label>
        <ColorPicker value={element.fill} onChange={handleFillChange} />
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">背景图片</h4>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <Button
          variant="secondary"
          size="sm"
          icon={<Upload className="w-4 h-4" />}
          onClick={() => fileInputRef.current?.click()}
          className="w-full"
        >
          {element.image ? '更换图片' : '上传图片'}
        </Button>

        {element.image && (
          <>
            <Slider
              label="图片透明度"
              value={(element.imageOpacity ?? 1) * 100}
              onChange={handleImageOpacityChange}
              min={0}
              max={100}
              step={1}
            />

            <Slider
              label="模糊"
              value={element.blur || 0}
              onChange={handleBlurChange}
              min={0}
              max={50}
              step={1}
            />
          </>
        )}
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">图案</h4>
        <Select
          label="图案类型"
          value={element.pattern?.type || 'none'}
          onChange={(value) =>
            value === 'none'
              ? handlePatternChange(null)
              : handlePatternChange({ type: value as Pattern['type'] })
          }
          options={patternTypeOptions}
        />

        {element.pattern && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">图案颜色</label>
              <ColorPicker
                value={{ type: 'solid', color: element.pattern.color }}
                onChange={(fill) =>
                  fill.type === 'solid' && handlePatternChange({ color: fill.color })
                }
                showGradient={false}
              />
            </div>

            <Slider
              label="图案大小"
              value={element.pattern.size}
              onChange={(value) => handlePatternChange({ size: value })}
              min={5}
              max={100}
              step={1}
            />

            <Slider
              label="图案透明度"
              value={element.pattern.opacity * 100}
              onChange={(value) => handlePatternChange({ opacity: value / 100 })}
              min={0}
              max={100}
              step={1}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default BackgroundProperties
