import React, { useState } from 'react'
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Grid3X3,
  Magnet,
  Ruler,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  MoveHorizontal,
  MoveVertical,
  Save,
  Palette,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCanvasStore, useElementStore, useHistoryStore } from '@/stores'
import { transformEngine } from '@/engines'
import type { Alignment, Artboard, AnyElement } from '@/types'
import ExportDropdown from './ExportDropdown'
import Input from '../common/Input'
import Button from '../common/Button'

interface ToolbarProps {
  workName: string
  onWorkNameChange: (name: string) => void
  onSave: () => void
  artboards: Artboard[]
  selectedElements: AnyElement[]
  className?: string
}

const Toolbar: React.FC<ToolbarProps> = ({
  workName,
  onWorkNameChange,
  onSave,
  artboards,
  selectedElements,
  className,
}) => {
  const [isEditingName, setIsEditingName] = useState(false)
  const [editName, setEditName] = useState(workName)

  const { zoom, zoomIn, zoomOut, setZoom, gridVisible, snapEnabled, guidesEnabled, toggleGrid, toggleSnap, toggleGuides } =
    useCanvasStore()
  const { updateElement, selectedIds } = useElementStore()
  const { canUndo, canRedo, undo, redo } = useHistoryStore()

  const handleNameSubmit = () => {
    onWorkNameChange(editName.trim() || '未命名作品')
    setIsEditingName(false)
  }

  const handleZoomReset = () => {
    setZoom(1)
  }

  const handleAlign = (alignment: Alignment) => {
    if (selectedIds.length < 2) return
    const activeArtboard = artboards.find((a) => artboards.some((ab) => ab.elements.some((e) => selectedIds.includes(e.id))))
    if (activeArtboard) {
      const elems = activeArtboard.elements.filter((e) => selectedIds.includes(e.id))
      const updated = transformEngine.align(elems, alignment)
      updated.forEach((elem) => updateElement(elem.id, elem))
    }
  }

  const handleDistributeHorizontal = () => {
    if (selectedIds.length < 3) return
    const activeArtboard = artboards.find((a) => artboards.some((ab) => ab.elements.some((e) => selectedIds.includes(e.id))))
    if (activeArtboard) {
      const elems = activeArtboard.elements.filter((e) => selectedIds.includes(e.id))
      const updated = transformEngine.distribute(elems, 'horizontal')
      updated.forEach((elem) => updateElement(elem.id, elem))
    }
  }

  const handleDistributeVertical = () => {
    if (selectedIds.length < 3) return
    const activeArtboard = artboards.find((a) => artboards.some((ab) => ab.elements.some((e) => selectedIds.includes(e.id))))
    if (activeArtboard) {
      const elems = activeArtboard.elements.filter((e) => selectedIds.includes(e.id))
      const updated = transformEngine.distribute(elems, 'vertical')
      updated.forEach((elem) => updateElement(elem.id, elem))
    }
  }

  const hasSelection = selectedIds.length > 0
  const hasMultiSelection = selectedIds.length > 1
  const hasEnoughForDistribution = selectedIds.length >= 3

  return (
    <div
      className={cn(
        'h-14 px-4 bg-white border-b border-gray-200 flex items-center justify-between gap-4',
        className
      )}
    >
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Palette className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 hidden sm:block">海报设计器</span>
        </div>

        <div className="h-6 w-px bg-gray-200" />

        {isEditingName ? (
          <Input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleNameSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
            className="w-48"
            autoFocus
          />
        ) : (
          <button
            onClick={() => {
              setEditName(workName)
              setIsEditingName(true)
            }}
            className="text-gray-900 font-medium hover:text-blue-600 transition-colors truncate max-w-[200px]"
          >
            {workName}
          </button>
        )}

        <Button variant="secondary" size="sm" icon={<Save className="w-4 h-4" />} onClick={onSave}>
          保存
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={undo}
            disabled={!canUndo()}
            className={cn(
              'p-2 rounded-md transition-colors',
              canUndo() ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
            )}
            title="撤销 (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo()}
            className={cn(
              'p-2 rounded-md transition-colors',
              canRedo() ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
            )}
            title="重做 (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div className="h-6 w-px bg-gray-200" />

        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={zoomOut}
            className="p-2 rounded-md hover:bg-white text-gray-700 transition-colors"
            title="缩小"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomReset}
            className="px-2 py-1 text-sm font-medium text-gray-700 hover:bg-white rounded-md transition-colors min-w-[50px] text-center"
            title="重置缩放"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            onClick={zoomIn}
            className="p-2 rounded-md hover:bg-white text-gray-700 transition-colors"
            title="放大"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        <div className="h-6 w-px bg-gray-200" />

        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={toggleGrid}
            className={cn(
              'p-2 rounded-md transition-colors',
              gridVisible ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-white'
            )}
            title="显示网格"
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={toggleSnap}
            className={cn(
              'p-2 rounded-md transition-colors',
              snapEnabled ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-white'
            )}
            title="吸附"
          >
            <Magnet className="w-4 h-4" />
          </button>
          <button
            onClick={toggleGuides}
            className={cn(
              'p-2 rounded-md transition-colors',
              guidesEnabled ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-white'
            )}
            title="智能参考线"
          >
            <Ruler className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <div className="flex items-center gap-0.5 pr-1 border-r border-gray-200">
            <button
              onClick={() => handleAlign('left')}
              disabled={!hasSelection}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasSelection ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="左对齐"
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleAlign('center-h')}
              disabled={!hasSelection}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasSelection ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="水平居中"
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleAlign('right')}
              disabled={!hasSelection}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasSelection ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="右对齐"
            >
              <AlignRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-0.5 px-1 border-r border-gray-200">
            <button
              onClick={() => handleAlign('top')}
              disabled={!hasSelection}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasSelection ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="顶部对齐"
            >
              <AlignStartVertical className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleAlign('center-v')}
              disabled={!hasSelection}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasSelection ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="垂直居中"
            >
              <AlignCenterVertical className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleAlign('bottom')}
              disabled={!hasSelection}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasSelection ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="底部对齐"
            >
              <AlignEndVertical className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-0.5 pl-1">
            <button
              onClick={handleDistributeHorizontal}
              disabled={!hasEnoughForDistribution}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasEnoughForDistribution ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="水平分布"
            >
              <MoveHorizontal className="w-4 h-4" />
            </button>
            <button
              onClick={handleDistributeVertical}
              disabled={!hasEnoughForDistribution}
              className={cn(
                'p-1.5 rounded-md transition-colors',
                hasEnoughForDistribution ? 'hover:bg-white text-gray-700' : 'text-gray-400 cursor-not-allowed'
              )}
              title="垂直分布"
            >
              <MoveVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        <ExportDropdown artboards={artboards} />
      </div>
    </div>
  )
}

export default Toolbar
