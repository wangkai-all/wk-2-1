import React, { useState, useRef, useEffect } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Fill, GradientStop, SolidFill, LinearGradientFill, RadialGradientFill } from '@/types'

interface ColorPickerProps {
  value: Fill
  onChange: (fill: Fill) => void
  presetColors?: string[]
  showGradient?: boolean
  className?: string
}

const DEFAULT_PRESETS = [
  '#000000', '#FFFFFF', '#EF4444', '#F97316', '#F59E0B',
  '#EAB308', '#84CC16', '#22C55E', '#10B981', '#14B8A6',
  '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1', '#8B5CF6',
  '#A855F7', '#D946EF', '#EC4899', '#F43F5E', '#6B7280',
]

const ColorPicker: React.FC<ColorPickerProps> = ({
  value,
  onChange,
  presetColors = DEFAULT_PRESETS,
  showGradient = true,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<'solid' | 'linear' | 'radial'>(value.type)
  const pickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getPreviewStyle = (): React.CSSProperties => {
    if (value.type === 'solid') {
      return { backgroundColor: value.color }
    }
    if (value.type === 'linear') {
      const stops = value.stops.map(s => `${s.color} ${s.offset * 100}%`).join(', ')
      return { background: `linear-gradient(${value.angle}deg, ${stops})` }
    }
    if (value.type === 'radial') {
      const stops = value.stops.map(s => `${s.color} ${s.offset * 100}%`).join(', ')
      return { background: `radial-gradient(circle at ${value.cx}% ${value.cy}%, ${stops})` }
    }
    return {}
  }

  const handleSolidColorChange = (color: string) => {
    onChange({ type: 'solid', color } as SolidFill)
  }

  const handleGradientStopChange = (index: number, color: string) => {
    if (value.type === 'solid') return
    const newStops = [...value.stops]
    newStops[index] = { ...newStops[index], color }
    onChange({ ...value, stops: newStops })
  }

  const handleGradientOffsetChange = (index: number, offset: number) => {
    if (value.type === 'solid') return
    const newStops = [...value.stops]
    newStops[index] = { ...newStops[index], offset }
    onChange({ ...value, stops: newStops })
  }

  const addGradientStop = () => {
    if (value.type === 'solid') return
    const newStops = [...value.stops]
    const lastStop = newStops[newStops.length - 1]
    newStops.push({ color: '#000000', offset: Math.min(lastStop.offset + 0.1, 1) })
    onChange({ ...value, stops: newStops })
  }

  const removeGradientStop = (index: number) => {
    if (value.type === 'solid') return
    if (value.stops.length <= 2) return
    const newStops = value.stops.filter((_, i) => i !== index)
    onChange({ ...value, stops: newStops })
  }

  const switchMode = (newMode: 'solid' | 'linear' | 'radial') => {
    setMode(newMode)
    if (newMode === 'solid') {
      const firstColor = value.type !== 'solid' ? value.stops[0]?.color || '#000000' : (value as SolidFill).color
      onChange({ type: 'solid', color: firstColor })
    } else if (newMode === 'linear') {
      const color = value.type === 'solid' ? (value as SolidFill).color : value.stops[0]?.color || '#000000'
      const stops: GradientStop[] = [
        { color, offset: 0 },
        { color: '#ffffff', offset: 1 },
      ]
      onChange({ type: 'linear', angle: 90, stops } as LinearGradientFill)
    } else if (newMode === 'radial') {
      const color = value.type === 'solid' ? (value as SolidFill).color : value.stops[0]?.color || '#000000'
      const stops: GradientStop[] = [
        { color, offset: 0 },
        { color: '#ffffff', offset: 1 },
      ]
      onChange({ type: 'radial', cx: 50, cy: 50, r: 50, stops } as RadialGradientFill)
    }
  }

  return (
    <div ref={pickerRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 w-full px-3 py-2 border border-gray-300 rounded-lg bg-white hover:border-gray-400 transition-colors"
      >
        <div
          className="w-6 h-6 rounded border border-gray-300"
          style={getPreviewStyle()}
        />
        <ChevronDown className={cn('w-4 h-4 ml-auto transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 p-4 bg-white border border-gray-200 rounded-lg shadow-xl z-50">
          {showGradient && (
            <div className="flex gap-1 mb-4">
              {(['solid', 'linear', 'radial'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => switchMode(m)}
                  className={cn(
                    'flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                    mode === m
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {m === 'solid' ? '纯色' : m === 'linear' ? '线性渐变' : '径向渐变'}
                </button>
              ))}
            </div>
          )}

          {mode === 'solid' && (
            <>
              <input
                type="color"
                value={value.type === 'solid' ? value.color : '#000000'}
                onChange={(e) => handleSolidColorChange(e.target.value)}
                className="w-full h-10 mb-3 rounded cursor-pointer"
              />
              <div className="grid grid-cols-10 gap-1">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleSolidColorChange(color)}
                    className="relative w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                  >
                    {value.type === 'solid' && value.color === color && (
                      <Check className="absolute inset-0 m-auto w-4 h-4 text-white drop-shadow" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}

          {mode !== 'solid' && value.type !== 'solid' && (
            <div className="space-y-3">
              {mode === 'linear' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">角度</label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={(value as LinearGradientFill).angle}
                    onChange={(e) => onChange({ ...value, angle: Number(e.target.value) } as LinearGradientFill)}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-500">{(value as LinearGradientFill).angle}°</span>
                </div>
              )}

              {mode === 'radial' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">中心 X</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={(value as RadialGradientFill).cx}
                      onChange={(e) => onChange({ ...value, cx: Number(e.target.value) } as RadialGradientFill)}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">中心 Y</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={(value as RadialGradientFill).cy}
                      onChange={(e) => onChange({ ...value, cy: Number(e.target.value) } as RadialGradientFill)}
                      className="w-full"
                    />
                  </div>
                </>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">渐变节点</label>
                  <button
                    onClick={addGradientStop}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + 添加
                  </button>
                </div>
                {value.stops.map((stop, index) => (
                  <div key={index} className="flex items-center gap-2 mb-2">
                    <input
                      type="color"
                      value={stop.color}
                      onChange={(e) => handleGradientStopChange(index, e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer"
                    />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={stop.offset * 100}
                      onChange={(e) => handleGradientOffsetChange(index, Number(e.target.value) / 100)}
                      className="flex-1"
                    />
                    <span className="w-10 text-sm text-gray-500">{Math.round(stop.offset * 100)}%</span>
                    {value.stops.length > 2 && (
                      <button
                        onClick={() => removeGradientStop(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ColorPicker
