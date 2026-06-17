import React from 'react'
import type { ShapeElement, Fill, Stroke } from '@/types'
import { useElementStore } from '@/stores'
import { shapes } from '@/data/shapes'
import { cn } from '@/lib/utils'
import ColorPicker from '../common/ColorPicker'
import Select from '../common/Select'
import Slider from '../common/Slider'

interface ShapePropertiesProps {
  element: ShapeElement
  className?: string
}

const ShapeProperties: React.FC<ShapePropertiesProps> = ({ element, className }) => {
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

  const handleShapeTypeChange = (shapeType: string) => {
    const shapeData = shapes.find((s) => s.type === shapeType)
    if (shapeData) {
      updateElement(element.id, {
        shapeType: shapeType as any,
        pathData: shapeData.pathData,
      })
    }
  }

  const shapeTypeOptions = shapes.map((shape) => ({
    value: shape.type,
    label: shape.type,
  }))

  const strokeWidthOptions = [
    { value: '0', label: '无' },
    { value: '1', label: '1px' },
    { value: '2', label: '2px' },
    { value: '3', label: '3px' },
    { value: '4', label: '4px' },
    { value: '5', label: '5px' },
    { value: '10', label: '10px' },
  ]

  const lineCapOptions = [
    { value: 'butt', label: '平切' },
    { value: 'round', label: '圆角' },
    { value: 'square', label: '方形' },
  ]

  const lineJoinOptions = [
    { value: 'miter', label: '尖角' },
    { value: 'round', label: '圆角' },
    { value: 'bevel', label: '斜切' },
  ]

  return (
    <div className={cn('space-y-4', className)}>
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">形状预览</h4>
        <div className="aspect-square bg-gray-100 rounded-lg p-4 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-24 h-24">
            <path
              d={element.pathData}
              fill={element.fill.type === 'solid' ? element.fill.color : 'url(#gradient)'}
              stroke={element.stroke?.color}
              strokeWidth={element.stroke?.width || 0}
            />
          </svg>
        </div>
      </div>

      <Select
        label="形状类型"
        value={element.shapeType}
        onChange={handleShapeTypeChange}
        options={shapeTypeOptions}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">填充颜色</label>
        <ColorPicker value={element.fill} onChange={handleFillChange} />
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

        {element.stroke && element.stroke.width > 0 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="端点"
                value={element.stroke.lineCap || 'butt'}
                onChange={(value) => handleStrokeChange({ lineCap: value as any })}
                options={lineCapOptions}
              />
              <Select
                label="连接"
                value={element.stroke.lineJoin || 'miter'}
                onChange={(value) => handleStrokeChange({ lineJoin: value as any })}
                options={lineJoinOptions}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">虚线</label>
              <div className="flex gap-2">
                {[
                  { value: [], label: '实线' },
                  { value: [5, 5], label: '虚线' },
                  { value: [10, 5], label: '长虚线' },
                  { value: [5, 5, 2, 5], label: '点划线' },
                ].map((dash) => (
                  <button
                    key={dash.label}
                    onClick={() => handleStrokeChange({ dashArray: dash.value })}
                    className={cn(
                      'flex-1 px-2 py-1 text-xs rounded border transition-colors',
                      JSON.stringify(element.stroke?.dashArray) === JSON.stringify(dash.value)
                        ? 'bg-blue-100 text-blue-600 border-blue-300'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    )}
                  >
                    {dash.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default ShapeProperties
