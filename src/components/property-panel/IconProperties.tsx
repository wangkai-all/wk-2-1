import React from 'react'
import type { IconElement, Fill, Stroke } from '@/types'
import { useElementStore } from '@/stores'
import { cn } from '@/lib/utils'
import ColorPicker from '../common/ColorPicker'
import Input from '../common/Input'
import Select from '../common/Select'
import Icon from '../common/Icon'

interface IconPropertiesProps {
  element: IconElement
  className?: string
}

const IconProperties: React.FC<IconPropertiesProps> = ({ element, className }) => {
  const { updateElement } = useElementStore()

  const handleFillChange = (fill: Fill) => {
    updateElement(element.id, { fill })
  }

  const handleStrokeChange = (updates: Partial<Stroke>) => {
    const currentStroke = element.stroke || {
      width: 0,
      color: '#000000',
    }
    updateElement(element.id, {
      stroke: { ...currentStroke, ...updates },
    })
  }

  const handleIconNameChange = (value: string) => {
    updateElement(element.id, { iconName: value })
  }

  const strokeWidthOptions = [
    { value: '0', label: '无' },
    { value: '1', label: '1px' },
    { value: '2', label: '2px' },
    { value: '3', label: '3px' },
  ]

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">图标预览</h4>
        <div className="aspect-square bg-gray-100 rounded-lg p-4 flex items-center justify-center">
          <div
            style={{
              color: element.fill.type === 'solid' ? element.fill.color : '#3B82F6',
            }}
          >
            <Icon name={element.iconName} size={64} />
          </div>
        </div>
      </div>

      <Input
        label="图标名称"
        value={element.iconName}
        onChange={(e) => handleIconNameChange(e.target.value)}
        placeholder="输入 lucide-react 图标名称"
      />

      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
        提示: 输入 lucide-react 图标名称，如 Star、Heart、ArrowRight 等
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">图标颜色</label>
        <ColorPicker value={element.fill} onChange={handleFillChange} showGradient={false} />
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">描边</h4>
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="宽度"
            value={String(element.stroke?.width || 0)}
            onChange={(value) => handleStrokeChange({ width: Number(value) })}
            options={strokeWidthOptions}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">颜色</label>
            <ColorPicker
              value={{ type: 'solid', color: element.stroke?.color || '#000000' }}
              onChange={(fill) =>
                fill.type === 'solid' && handleStrokeChange({ color: fill.color })
              }
              showGradient={false}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default IconProperties
