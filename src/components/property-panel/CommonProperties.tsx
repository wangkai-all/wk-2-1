import React from 'react'
import type { AnyElement, Shadow, Stroke } from '@/types'
import { useElementStore } from '@/stores'
import { cn } from '@/lib/utils'
import Slider from '../common/Slider'
import Input from '../common/Input'
import ColorPicker from '../common/ColorPicker'
import Select from '../common/Select'

interface CommonPropertiesProps {
  element: AnyElement
  className?: string
}

const CommonProperties: React.FC<CommonPropertiesProps> = ({ element, className }) => {
  const { updateElement } = useElementStore()

  const handlePositionChange = (axis: 'x' | 'y', value: number) => {
    updateElement(element.id, { [axis]: value })
  }

  const handleSizeChange = (dimension: 'width' | 'height', value: number) => {
    updateElement(element.id, { [dimension]: value })
  }

  const handleRotationChange = (value: number) => {
    updateElement(element.id, { rotation: value })
  }

  const handleOpacityChange = (value: number) => {
    updateElement(element.id, { opacity: value / 100 })
  }

  const handleBorderRadiusChange = (value: number) => {
    updateElement(element.id, { borderRadius: value })
  }

  const handleBorderChange = (updates: Partial<{ borderWidth: number; borderColor: string }>) => {
    updateElement(element.id, updates)
  }

  const handleShadowChange = (shadow: Partial<Shadow>) => {
    const currentShadow = element.shadow || {
      x: 0,
      y: 0,
      blur: 0,
      spread: 0,
      color: '#000000',
      inset: false,
    }
    updateElement(element.id, {
      shadow: { ...currentShadow, ...shadow },
    })
  }

  const borderWidthOptions = [
    { value: '0', label: '无' },
    { value: '1', label: '1px' },
    { value: '2', label: '2px' },
    { value: '3', label: '3px' },
    { value: '4', label: '4px' },
    { value: '5', label: '5px' },
  ]

  const blendModeOptions = [
    { value: 'normal', label: '正常' },
    { value: 'multiply', label: '正片叠底' },
    { value: 'screen', label: '滤色' },
    { value: 'overlay', label: '叠加' },
    { value: 'darken', label: '变暗' },
    { value: 'lighten', label: '变亮' },
    { value: 'color-dodge', label: '颜色减淡' },
    { value: 'color-burn', label: '颜色加深' },
    { value: 'hard-light', label: '强光' },
    { value: 'soft-light', label: '柔光' },
  ]

  return (
    <div className={cn('space-y-4', className)}>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="X"
          type="number"
          value={Math.round(element.x)}
          onChange={(e) => handlePositionChange('x', Number(e.target.value))}
        />
        <Input
          label="Y"
          type="number"
          value={Math.round(element.y)}
          onChange={(e) => handlePositionChange('y', Number(e.target.value))}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="宽度"
          type="number"
          value={Math.round(element.width)}
          onChange={(e) => handleSizeChange('width', Number(e.target.value))}
        />
        <Input
          label="高度"
          type="number"
          value={Math.round(element.height)}
          onChange={(e) => handleSizeChange('height', Number(e.target.value))}
        />
      </div>

      <Slider
        label="旋转"
        value={element.rotation}
        onChange={handleRotationChange}
        min={0}
        max={360}
        step={1}
      />

      <Slider
        label="透明度"
        value={element.opacity * 100}
        onChange={handleOpacityChange}
        min={0}
        max={100}
        step={1}
        minLabel="透明"
        maxLabel="不透明"
      />

      <Slider
        label="圆角"
        value={element.borderRadius || 0}
        onChange={handleBorderRadiusChange}
        min={0}
        max={100}
        step={1}
      />

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">边框</h4>
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="宽度"
            value={String(element.borderWidth || 0)}
            onChange={(value) => handleBorderChange({ borderWidth: Number(value) })}
            options={borderWidthOptions}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">颜色</label>
            <ColorPicker
              value={{ type: 'solid', color: element.borderColor || '#000000' }}
              onChange={(fill) =>
                fill.type === 'solid' && handleBorderChange({ borderColor: fill.color })
              }
              showGradient={false}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">阴影</h4>
        <div className="grid grid-cols-2 gap-3">
          <Slider
            label="X 偏移"
            value={element.shadow?.x || 0}
            onChange={(value) => handleShadowChange({ x: value })}
            min={-50}
            max={50}
            step={1}
            showInput={false}
          />
          <Slider
            label="Y 偏移"
            value={element.shadow?.y || 0}
            onChange={(value) => handleShadowChange({ y: value })}
            min={-50}
            max={50}
            step={1}
            showInput={false}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Slider
            label="模糊"
            value={element.shadow?.blur || 0}
            onChange={(value) => handleShadowChange({ blur: value })}
            min={0}
            max={100}
            step={1}
            showInput={false}
          />
          <Slider
            label="扩展"
            value={element.shadow?.spread || 0}
            onChange={(value) => handleShadowChange({ spread: value })}
            min={-50}
            max={50}
            step={1}
            showInput={false}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">阴影颜色</label>
          <ColorPicker
            value={{ type: 'solid', color: element.shadow?.color || '#000000' }}
            onChange={(fill) =>
              fill.type === 'solid' && handleShadowChange({ color: fill.color })
            }
            showGradient={false}
          />
        </div>
      </div>

      <div>
        <Select
          label="混合模式"
          value={element.blendMode || 'normal'}
          onChange={(value) => updateElement(element.id, { blendMode: value as any })}
          options={blendModeOptions}
        />
      </div>
    </div>
  )
}

export default CommonProperties
