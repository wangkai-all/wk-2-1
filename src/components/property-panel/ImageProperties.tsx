import React, { useRef } from 'react'
import type { ImageElement, ImageFilters } from '@/types'
import { useElementStore } from '@/stores'
import { cn } from '@/lib/utils'
import Slider from '../common/Slider'
import Select from '../common/Select'
import Button from '../common/Button'
import { Upload, RotateCw, FlipHorizontal, FlipVertical } from 'lucide-react'

interface ImagePropertiesProps {
  element: ImageElement
  className?: string
}

const ImageProperties: React.FC<ImagePropertiesProps> = ({ element, className }) => {
  const { updateElement } = useElementStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFilterChange = (filter: keyof ImageFilters, value: number) => {
    const newFilters = { ...element.filters, [filter]: value }
    updateElement(element.id, { filters: newFilters })
  }

  const handleObjectFitChange = (value: 'cover' | 'contain' | 'fill') => {
    updateElement(element.id, { objectFit: value })
  }

  const handleFlipX = () => {
    updateElement(element.id, { flippedX: !element.flippedX })
  }

  const handleFlipY = () => {
    updateElement(element.id, { flippedY: !element.flippedY })
  }

  const handleResetFilters = () => {
    updateElement(element.id, {
      filters: {
        brightness: 100,
        contrast: 100,
        saturate: 100,
        grayscale: 0,
        sepia: 0,
        hueRotate: 0,
        blur: 0,
      },
    })
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      updateElement(element.id, { src: dataUrl, isPlaceholder: false })
    }
    reader.readAsDataURL(file)
  }

  const objectFitOptions = [
    { value: 'cover', label: '填充' },
    { value: 'contain', label: '适应' },
    { value: 'fill', label: '拉伸' },
  ]

  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">图片</h4>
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
          更换图片
        </Button>

        {element.src && (
          <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={element.src}
              alt={element.name}
              className="w-full h-full object-contain"
            />
          </div>
        )}
      </div>

      <Select
        label="填充方式"
        value={element.objectFit}
        onChange={(value) => handleObjectFitChange(value as 'cover' | 'contain' | 'fill')}
        options={objectFitOptions}
      />

      <div className="flex gap-2">
        <button
          onClick={handleFlipX}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg border transition-colors',
            element.flippedX
              ? 'bg-blue-100 text-blue-600 border-blue-300'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          )}
        >
          <FlipHorizontal className="w-4 h-4" />
          水平翻转
        </button>
        <button
          onClick={handleFlipY}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg border transition-colors',
            element.flippedY
              ? 'bg-blue-100 text-blue-600 border-blue-300'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          )}
        >
          <FlipVertical className="w-4 h-4" />
          垂直翻转
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-900">滤镜</h4>
          <button
            onClick={handleResetFilters}
            className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <RotateCw className="w-3 h-3" />
            重置
          </button>
        </div>

        <Slider
          label="亮度"
          value={element.filters.brightness}
          onChange={(value) => handleFilterChange('brightness', value)}
          min={0}
          max={200}
          step={1}
          showInput={false}
        />

        <Slider
          label="对比度"
          value={element.filters.contrast}
          onChange={(value) => handleFilterChange('contrast', value)}
          min={0}
          max={200}
          step={1}
          showInput={false}
        />

        <Slider
          label="饱和度"
          value={element.filters.saturate}
          onChange={(value) => handleFilterChange('saturate', value)}
          min={0}
          max={200}
          step={1}
          showInput={false}
        />

        <Slider
          label="灰度"
          value={element.filters.grayscale}
          onChange={(value) => handleFilterChange('grayscale', value)}
          min={0}
          max={100}
          step={1}
          showInput={false}
        />

        <Slider
          label="棕褐色"
          value={element.filters.sepia}
          onChange={(value) => handleFilterChange('sepia', value)}
          min={0}
          max={100}
          step={1}
          showInput={false}
        />

        <Slider
          label="色相旋转"
          value={element.filters.hueRotate}
          onChange={(value) => handleFilterChange('hueRotate', value)}
          min={0}
          max={360}
          step={1}
          showInput={false}
        />

        <Slider
          label="模糊"
          value={element.filters.blur}
          onChange={(value) => handleFilterChange('blur', value)}
          min={0}
          max={20}
          step={0.5}
          showInput={false}
        />
      </div>
    </div>
  )
}

export default ImageProperties
