import React, { useRef } from 'react'
import { Image } from 'lucide-react'
import type { ImageElement as ImageElementType, ImageFilters, Crop } from '@/types'
import { registerElement, type ElementRendererProps, type PropertyPanelProps } from './registry'
import { generateId, filtersToCSS } from '@/utils'
import { DEFAULT_IMAGE_FILTERS } from '@/constants'

const ImageElementRenderer: React.FC<ElementRendererProps<ImageElementType>> = ({
  element,
  isSelected,
  onMouseDown,
  onDoubleClick,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleClick = (e: React.MouseEvent) => {
    if (!element.src) {
      e.stopPropagation()
      fileInputRef.current?.click()
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const src = event.target?.result as string
        const updateEvent = new CustomEvent('element-update', {
          detail: { ...element, src, updatedAt: Date.now() }
        })
        window.dispatchEvent(updateEvent)
      }
      reader.readAsDataURL(file)
    }
  }

  const filterStyle = filtersToCSS(element.filters)
  const clipPathId = `clip-${element.id}`

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <svg
        width="100%"
        height="100%"
        onMouseDown={onMouseDown}
        onDoubleClick={onDoubleClick}
        onClick={handleClick}
        style={{ cursor: isSelected ? 'move' : 'pointer', display: 'block' }}
      >
        <defs>
          {element.crop && (
            <clipPath id={clipPathId}>
              <rect
                x={element.crop.x}
                y={element.crop.y}
                width={element.crop.width}
                height={element.crop.height}
              />
            </clipPath>
          )}
        </defs>

        {element.src ? (
          <g clipPath={element.crop ? `url(#${clipPathId})` : undefined}>
            <image
              href={element.src}
              width="100%"
              height="100%"
              preserveAspectRatio={
                element.objectFit === 'cover'
                  ? 'xMidYMid slice'
                  : element.objectFit === 'contain'
                  ? 'xMidYMid meet'
                  : 'none'
              }
              style={{
                filter: filterStyle,
                borderRadius: element.borderRadius || 0,
              }}
            />
          </g>
        ) : (
          <g>
            <rect width="100%" height="100%" fill="#e5e7eb" rx={element.borderRadius || 0} />
            <text
              x="50%"
              y="50%"
              dominantBaseline="middle"
              textAnchor="middle"
              fill="#6b7280"
              fontSize="14"
            >
              点击上传图片
            </text>
          </g>
        )}
      </svg>
    </>
  )
}

const ImageElementPropertyPanel: React.FC<PropertyPanelProps<ImageElementType>> = ({ element, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleChange = <K extends keyof ImageElementType>(key: K, value: ImageElementType[K]) => {
    onChange({ ...element, [key]: value, updatedAt: Date.now() })
  }

  const handleFilterChange = <K extends keyof ImageFilters>(key: K, value: ImageFilters[K]) => {
    onChange({ ...element, filters: { ...element.filters, [key]: value }, updatedAt: Date.now() })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const src = event.target?.result as string
        onChange({ ...element, src, updatedAt: Date.now() })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCrop = () => {
    handleChange('crop', {
      x: 0,
      y: 0,
      width: element.width,
      height: element.height,
      rotation: 0,
    })
  }

  const handleResetCrop = () => {
    handleChange('crop', undefined)
  }

  const handleResetFilters = () => {
    onChange({ ...element, filters: { ...DEFAULT_IMAGE_FILTERS }, updatedAt: Date.now() })
  }

  const filterControls: { key: keyof ImageFilters; label: string; min: number; max: number; step: number; unit?: string }[] = [
    { key: 'brightness', label: '亮度', min: 0, max: 200, step: 1, unit: '%' },
    { key: 'contrast', label: '对比度', min: 0, max: 200, step: 1, unit: '%' },
    { key: 'saturate', label: '饱和度', min: 0, max: 200, step: 1, unit: '%' },
    { key: 'grayscale', label: '灰度', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'sepia', label: '褐色', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'hueRotate', label: '色相', min: 0, max: 360, step: 1, unit: '°' },
    { key: 'blur', label: '模糊', min: 0, max: 20, step: 0.5, unit: 'px' },
  ]

  return (
    <div className="space-y-4 p-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">图片</label>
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
            onClick={() => handleChange('src', '')}
            className="py-2 px-4 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
          >
            清除
          </button>
        </div>
        {element.src && (
          <div className="mt-2">
            <img src={element.src} alt="预览" className="w-full h-32 object-cover rounded-md" />
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          透明度: {Math.round(element.opacity * 100)}%
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={element.opacity}
          onChange={(e) => handleChange('opacity', parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">填充方式</label>
        <select
          value={element.objectFit}
          onChange={(e) => handleChange('objectFit', e.target.value as ImageElementType['objectFit'])}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="cover">覆盖 (cover)</option>
          <option value="contain">包含 (contain)</option>
          <option value="fill">拉伸 (fill)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          圆角: {element.borderRadius || 0}px
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={element.borderRadius || 0}
          onChange={(e) => handleChange('borderRadius', parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">裁剪</label>
        <div className="flex space-x-2">
          <button
            onClick={handleCrop}
            className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors border border-gray-300"
          >
            启用裁剪
          </button>
          <button
            onClick={handleResetCrop}
            className="py-2 px-4 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors border border-gray-300"
          >
            重置
          </button>
        </div>
        {element.crop && (
          <div className="mt-2 p-2 bg-gray-50 rounded-md text-xs text-gray-600">
            裁剪区域: ({element.crop.x}, {element.crop.y}) - {element.crop.width}x{element.crop.height}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">滤镜</label>
          <button
            onClick={handleResetFilters}
            className="text-xs text-blue-500 hover:text-blue-700"
          >
            重置
          </button>
        </div>
        <div className="space-y-3">
          {filterControls.map((control) => (
            <div key={control.key}>
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>{control.label}</span>
                <span>{element.filters[control.key]}{control.unit}</span>
              </div>
              <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={element.filters[control.key]}
                onChange={(e) => handleFilterChange(control.key, parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

registerElement<ImageElementType>({
  type: 'image',
  name: '图片',
  icon: <Image size={20} />,
  renderer: ImageElementRenderer,
  propertyPanel: ImageElementPropertyPanel,
  create: (x, y, width, height) => ({
    id: generateId(),
    type: 'image',
    name: '图片',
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
    src: '',
    filters: { ...DEFAULT_IMAGE_FILTERS },
    objectFit: 'cover',
  }),
  getImages: (element) => (element.src ? [element.src] : []),
  toSVG: (element) => {
    const filterStyle = filtersToCSS(element.filters)
    const clipPathId = `clip-${element.id}`

    let clipPathDef = ''
    if (element.crop) {
      clipPathDef = `
        <defs>
          <clipPath id="${clipPathId}">
            <rect x="${element.crop.x}" y="${element.crop.y}" width="${element.crop.width}" height="${element.crop.height}" />
          </clipPath>
        </defs>
      `
    }

    const preserveAspectRatio =
      element.objectFit === 'cover'
        ? 'xMidYMid slice'
        : element.objectFit === 'contain'
        ? 'xMidYMid meet'
        : 'none'

    return `
      ${clipPathDef}
      <g ${element.crop ? `clip-path="url(#${clipPathId})"` : ''}>
        <image
          href="${element.src}"
          width="100%"
          height="100%"
          preserveAspectRatio="${preserveAspectRatio}"
          style="filter: ${filterStyle}; border-radius: ${element.borderRadius || 0}px;"
        />
      </g>
    `.trim()
  },
  defaultSize: { width: 200, height: 150 },
  supportsRotation: true,
  supportsResize: true,
  minSize: { width: 50, height: 50 },
})
