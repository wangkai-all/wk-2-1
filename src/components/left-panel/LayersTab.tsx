import React, { useCallback, useState } from 'react'
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Type,
  Image,
  Shapes,
  QrCode,
  Layout,
  ChevronRight,
  GripVertical,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useElementStore } from '@/stores'
import type { AnyElement, ElementType } from '@/types'

const getElementIcon = (type: ElementType) => {
  switch (type) {
    case 'text':
      return <Type className="w-4 h-4" />
    case 'image':
      return <Image className="w-4 h-4" />
    case 'shape':
      return <Shapes className="w-4 h-4" />
    case 'icon':
      return <Layout className="w-4 h-4" />
    case 'qrcode':
      return <QrCode className="w-4 h-4" />
    case 'background':
      return <Layout className="w-4 h-4" />
    default:
      return <Layout className="w-4 h-4" />
  }
}

const getElementColor = (type: ElementType): string => {
  switch (type) {
    case 'text':
      return 'bg-blue-100 text-blue-600'
    case 'image':
      return 'bg-green-100 text-green-600'
    case 'shape':
      return 'bg-purple-100 text-purple-600'
    case 'icon':
      return 'bg-orange-100 text-orange-600'
    case 'qrcode':
      return 'bg-cyan-100 text-cyan-600'
    case 'background':
      return 'bg-pink-100 text-pink-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

interface LayerItemProps {
  element: AnyElement
  isSelected: boolean
  isGrouped?: boolean
  onSelect: (id: string, multi: boolean) => void
  onToggleVisibility: (id: string) => void
  onToggleLock: (id: string) => void
  onDragStart: (e: React.DragEvent, id: string) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent, targetId: string) => void
  draggedId: string | null
  dragOverId: string | null
}

const LayerItem: React.FC<LayerItemProps> = ({
  element,
  isSelected,
  isGrouped,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDragStart,
  onDragOver,
  onDrop,
  draggedId,
  dragOverId,
}) => {
  const [isExpanded, setIsExpanded] = useState(true)

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect(element.id, e.shiftKey || e.metaKey || e.ctrlKey)
  }

  const handleVisibilityClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onToggleVisibility(element.id)
  }

  const handleLockClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onToggleLock(element.id)
  }

  const isDragging = draggedId === element.id
  const isDragOver = dragOverId === element.id

  return (
    <>
      <div
        draggable
        onDragStart={(e) => onDragStart(e, element.id)}
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, element.id)}
        onClick={handleClick}
        className={cn(
          'group flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all duration-150',
          'hover:bg-gray-100',
          isSelected && 'bg-blue-50 hover:bg-blue-50',
          isDragging && 'opacity-50',
          isDragOver && 'border-t-2 border-blue-500',
          element.locked && 'opacity-60'
        )}
      >
        <GripVertical className="w-4 h-4 text-gray-300 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity" />

        {isGrouped && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsExpanded(!isExpanded)
            }}
            className="p-0.5 text-gray-400 hover:text-gray-600 rounded"
          >
            <ChevronRight
              className={cn('w-4 h-4 transition-transform', isExpanded && 'rotate-90')}
            />
          </button>
        )}

        <div
          className={cn(
            'w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0',
            getElementColor(element.type)
          )}
        >
          {getElementIcon(element.type)}
        </div>

        <span
          className={cn(
            'flex-1 text-sm truncate',
            isSelected ? 'text-blue-700 font-medium' : 'text-gray-700'
          )}
        >
          {element.name}
        </span>

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleVisibilityClick}
            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
          >
            {element.visible ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            onClick={handleLockClick}
            className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
          >
            {element.locked ? (
              <Lock className="w-3.5 h-3.5" />
            ) : (
              <Unlock className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </>
  )
}

const LayersTab: React.FC = () => {
  const { elements, selectedIds, selectElement, updateElement, groupIdMap } = useElementStore()
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)

  const sortedElements = [...elements].sort((a, b) => b.zIndex - a.zIndex)

  const handleToggleVisibility = useCallback(
    (id: string) => {
      const element = elements.find((e) => e.id === id)
      if (element) {
        updateElement(id, { visible: !element.visible })
      }
    },
    [elements, updateElement]
  )

  const handleToggleLock = useCallback(
    (id: string) => {
      const element = elements.find((e) => e.id === id)
      if (element) {
        updateElement(id, { locked: !element.locked })
      }
    },
    [elements, updateElement]
  )

  const handleDragStart = useCallback((e: React.DragEvent, id: string) => {
    setDraggedId(id)
    e.dataTransfer.setData('text/plain', id)
    e.dataTransfer.effectAllowed = 'move'
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    const target = e.currentTarget as HTMLElement
    const layerItem = target.closest('[data-element-id]') as HTMLElement
    if (layerItem?.dataset.elementId) {
      setDragOverId(layerItem.dataset.elementId)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent, targetId: string) => {
      e.preventDefault()
      const sourceId = e.dataTransfer.getData('text/plain')

      if (sourceId && sourceId !== targetId) {
        const sourceElement = elements.find((e) => e.id === sourceId)
        const targetElement = elements.find((e) => e.id === targetId)

        if (sourceElement && targetElement) {
          const sourceZIndex = sourceElement.zIndex
          const targetZIndex = targetElement.zIndex

          if (sourceZIndex > targetZIndex) {
            updateElement(sourceId, { zIndex: targetZIndex })
            elements.forEach((el) => {
              if (el.id !== sourceId && el.zIndex >= targetZIndex && el.zIndex < sourceZIndex) {
                updateElement(el.id, { zIndex: el.zIndex + 1 })
              }
            })
          } else {
            updateElement(sourceId, { zIndex: targetZIndex - 1 })
            elements.forEach((el) => {
              if (el.id !== sourceId && el.zIndex > sourceZIndex && el.zIndex < targetZIndex) {
                updateElement(el.id, { zIndex: el.zIndex - 1 })
              }
            })
          }
        }
      }

      setDraggedId(null)
      setDragOverId(null)
    },
    [elements, updateElement]
  )

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">图层列表</h3>
        <span className="text-xs text-gray-500">{elements.length} 个元素</span>
      </div>

      {elements.length === 0 ? (
        <div className="text-center py-12">
          <Layout className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">暂无图层</p>
          <p className="text-xs text-gray-400 mt-1">从元素库添加元素开始创作</p>
        </div>
      ) : (
        <div className="space-y-0.5">
          {sortedElements.map((element) => (
            <div key={element.id} data-element-id={element.id}>
              <LayerItem
                element={element}
                isSelected={selectedIds.includes(element.id)}
                isGrouped={!!element.groupId && groupIdMap[element.groupId]?.length > 1}
                onSelect={selectElement}
                onToggleVisibility={handleToggleVisibility}
                onToggleLock={handleToggleLock}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                draggedId={draggedId}
                dragOverId={dragOverId}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default LayersTab
