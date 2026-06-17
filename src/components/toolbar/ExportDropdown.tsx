import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, FileImage, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { exportEngine } from '@/engines'
import type { Artboard } from '@/types'

interface ExportOption {
  format: 'png' | 'jpg' | 'svg' | 'pdf'
  label: string
  icon: React.ReactNode
  description: string
}

interface ExportDropdownProps {
  artboards: Artboard[]
  disabled?: boolean
  className?: string
}

const ExportDropdown: React.FC<ExportDropdownProps> = ({
  artboards,
  disabled = false,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [exporting, setExporting] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const exportOptions: ExportOption[] = [
    {
      format: 'png',
      label: 'PNG 图片',
      icon: <FileImage className="w-5 h-5" />,
      description: '无损压缩，支持透明背景',
    },
    {
      format: 'jpg',
      label: 'JPG 图片',
      icon: <FileImage className="w-5 h-5" />,
      description: '有损压缩，文件更小',
    },
    {
      format: 'svg',
      label: 'SVG 矢量',
      icon: <FileText className="w-5 h-5" />,
      description: '矢量格式，可无限缩放',
    },
    {
      format: 'pdf',
      label: 'PDF 文档',
      icon: <FileText className="w-5 h-5" />,
      description: '多页文档，适合打印',
    },
  ]

  const handleExport = async (format: 'png' | 'jpg' | 'svg' | 'pdf') => {
    if (artboards.length === 0) return

    setExporting(format)
    try {
      if (format === 'png') {
        await exportEngine.exportPNG(artboards[0], { scale: 2 })
      } else if (format === 'jpg') {
        await exportEngine.exportJPG(artboards[0], { scale: 2, quality: 0.92 })
      } else if (format === 'svg') {
        await exportEngine.exportSVG(artboards[0])
      } else if (format === 'pdf') {
        await exportEngine.exportPDF(artboards)
      }
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setExporting(null)
      setIsOpen(false)
    }
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled || artboards.length === 0}
        className={cn(
          'flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        <FileText className="w-4 h-4" />
        导出
        <ChevronDown className={cn('w-4 h-4 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-sm font-medium text-gray-700">选择导出格式</p>
          </div>
          <div className="p-2">
            {exportOptions.map((option) => (
              <button
                key={option.format}
                onClick={() => handleExport(option.format)}
                disabled={exporting !== null}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-100 transition-colors text-left',
                  exporting === option.format && 'opacity-50 cursor-wait'
                )}
              >
                <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-blue-100 text-blue-600 rounded-lg">
                  {option.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {option.label}
                    {exporting === option.format && ' (导出中...)'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{option.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ExportDropdown
