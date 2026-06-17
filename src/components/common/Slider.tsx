import React, { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface SliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  showInput?: boolean
  minLabel?: string
  maxLabel?: string
  className?: string
}

const Slider: React.FC<SliderProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showInput = true,
  minLabel,
  maxLabel,
  className,
}) => {
  const [inputValue, setInputValue] = useState(String(value))
  const [isDragging, setIsDragging] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setInputValue(String(value))
  }, [value])

  const percentage = ((value - min) / (max - min)) * 100

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement> | React.MouseEvent) => {
    if (!trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const newPercentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
    const newValue = min + (newPercentage / 100) * (max - min)
    const steppedValue = Math.round(newValue / step) * step
    onChange(Math.max(min, Math.min(max, steppedValue)))
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    handleTrackClick(e)
  }

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!trackRef.current) return
      const rect = trackRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const newPercentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
      const newValue = min + (newPercentage / 100) * (max - min)
      const steppedValue = Math.round(newValue / step) * step
      onChange(Math.max(min, Math.min(max, steppedValue)))
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, min, max, step, onChange])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleInputBlur = () => {
    const numValue = parseFloat(inputValue)
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(min, Math.min(max, numValue))
      const steppedValue = Math.round(clampedValue / step) * step
      onChange(steppedValue)
    } else {
      setInputValue(String(value))
    }
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleInputBlur()
    }
  }

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">{label}</label>
          {showInput && (
            <input
              type="number"
              value={inputValue}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              onKeyDown={handleInputKeyDown}
              min={min}
              max={max}
              step={step}
              className="w-16 px-2 py-1 text-sm text-right border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>
      )}
      <div className="flex items-center gap-3">
        {minLabel && (
          <span className="text-xs text-gray-500 whitespace-nowrap">{minLabel}</span>
        )}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          onMouseDown={handleMouseDown}
          className="relative flex-1 h-2 bg-gray-200 rounded-full cursor-pointer"
        >
          <div
            className="absolute h-full bg-blue-600 rounded-full"
            style={{ width: `${percentage}%` }}
          />
          <div
            className={cn(
              'absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-white border-2 border-blue-600 rounded-full shadow cursor-grab transition-shadow',
              isDragging && 'cursor-grabbing shadow-lg'
            )}
            style={{ left: `${percentage}%` }}
          />
        </div>
        {maxLabel && (
          <span className="text-xs text-gray-500 whitespace-nowrap">{maxLabel}</span>
        )}
      </div>
    </div>
  )
}

export default Slider
