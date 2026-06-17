import React, { useState, useEffect, useRef } from 'react'
import { useElementStore, useCanvasStore } from '@/stores'
import { transformEngine } from '@/engines'
import type { AnyElement } from '@/types'
import { cn } from '@/lib/utils'
import {
  Copy,
  ClipboardPaste,
  Trash2,
  Layers,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ChevronsDown,
  Lock,
  Unlock,
  Group,
  Ungroup,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  MoveHorizontal,
  MoveVertical,
  Move,
  ChevronRight,
} from 'lucide-react'

interface ContextMenuProps {
  className?: string
}

interface ContextMenuState {
  visible: boolean
  x: number
  y: number
  targetElement: AnyElement | null
}

interface SubMenuState {
  [key: string]: boolean
}

const ContextMenu: React.FC<ContextMenuProps> = ({ className }) => {
  const menuRef = useRef<HTMLDivElement>(null)
  const [menu, setMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    targetElement: null,
  })
  const [subMenus, setSubMenus] = useState<SubMenuState>({})

  const {
    elements,
    selectedIds,
    selectElement,
    addElement,
    deleteElement,
    copyElement,
    pasteElement,
    updateElement,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
    groupElements,
    ungroupElements,
    toggleLock,
  } = useElementStore()

  const { panX, panY, zoom } = useCanvasStore()

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()

      const target = e.target as HTMLElement
      const elementNode = target.closest('[data-element-id]')
      const elementId = elementNode?.getAttribute('data-element-id')

      let targetElement: AnyElement | null = null
      if (elementId) {
        targetElement = elements.find((e) => e.id === elementId) || null
        if (targetElement && !selectedIds.includes(targetElement.id)) {
          selectElement(targetElement.id)
        }
      }

      const menuX = e.clientX
      const menuY = e.clientY

      const menuWidth = 240
      const menuHeight = 400
      const adjustedX = Math.min(menuX, window.innerWidth - menuWidth)
      const adjustedY = Math.min(menuY, window.innerHeight - menuHeight)

      setMenu({
        visible: true,
        x: adjustedX,
        y: adjustedY,
        targetElement,
      })
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenu((prev) => ({ ...prev, visible: false }))
        setSubMenus({})
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu((prev) => ({ ...prev, visible: false }))
        setSubMenus({})
      }
    }

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [elements, selectedIds, selectElement])

  const handleCopy = () => {
    if (selectedIds.length > 0) {
      copyElement(selectedIds)
    }
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handlePaste = () => {
    pasteElement()
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleDelete = () => {
    if (selectedIds.length > 0) {
      selectedIds.forEach((id) => deleteElement(id))
    }
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleCopyHere = () => {
    if (selectedIds.length > 0) {
      const canvasX = (menu.x - panX) / zoom
      const canvasY = (menu.y - panY) / zoom

      copyElement(selectedIds)

      const originalElements = elements.filter((e) => selectedIds.includes(e.id))
      const minX = Math.min(...originalElements.map((e) => e.x))
      const minY = Math.min(...originalElements.map((e) => e.y))
      const offsetX = canvasX - minX
      const offsetY = canvasY - minY

      setTimeout(() => {
        const pastedElements = elements.slice(-selectedIds.length)
        pastedElements.forEach((elem) => {
          updateElement(elem.id, {
            x: elem.x + offsetX,
            y: elem.y + offsetY,
          })
        })
      }, 10)
    }
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleBringForward = () => {
    selectedIds.forEach((id) => bringForward(id))
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleSendBackward = () => {
    selectedIds.forEach((id) => sendBackward(id))
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleBringToFront = () => {
    selectedIds.forEach((id) => bringToFront(id))
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleSendToBack = () => {
    selectedIds.forEach((id) => sendToBack(id))
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleGroup = () => {
    if (selectedIds.length >= 2) {
      groupElements(selectedIds)
    }
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleUngroup = () => {
    selectedIds.forEach((id) => ungroupElements(id))
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleToggleLock = () => {
    selectedIds.forEach((id) => toggleLock(id))
    setMenu((prev) => ({ ...prev, visible: false }))
  }

  const handleAlign = (type: 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom') => {
    if (selectedIds.length >= 2) {
      const updatedElements = transformEngine.align(
        elements.filter((e) => selectedIds.includes(e.id)),
        type
      )
      updatedElements.forEach((elem) => updateElement(elem.id, elem))
    }
    setMenu((prev) => ({ ...prev, visible: false }))
    setSubMenus({})
  }

  const handleDistribute = (direction: 'horizontal' | 'vertical') => {
    if (selectedIds.length >= 3) {
      const updatedElements = transformEngine.distribute(
        elements.filter((e) => selectedIds.includes(e.id)),
        direction
      )
      updatedElements.forEach((elem) => updateElement(elem.id, elem))
    }
    setMenu((prev) => ({ ...prev, visible: false }))
    setSubMenus({})
  }

  const toggleSubMenu = (key: string) => {
    setSubMenus((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const hasSelection = selectedIds.length > 0
  const hasMultipleSelection = selectedIds.length >= 2
  const hasTripleSelection = selectedIds.length >= 3
  const hasGroupSelection = selectedIds.some((id) => {
    const elem = elements.find((e) => e.id === id)
    return elem?.groupId
  })

  const renderMenuItem = (
    icon: React.ReactNode,
    label: string,
    onClick: () => void,
    disabled: boolean = false,
    shortcut?: string
  ) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors',
        disabled
          ? 'text-gray-400 cursor-not-allowed'
          : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
      )}
    >
      <span className="w-4 h-4 flex-shrink-0">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {shortcut && <span className="text-xs text-gray-400">{shortcut}</span>}
    </button>
  )

  const renderSubMenuItem = (
    icon: React.ReactNode,
    label: string,
    onClick: () => void,
    disabled: boolean = false
  ) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors',
        disabled
          ? 'text-gray-400 cursor-not-allowed'
          : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
      )}
    >
      <span className="w-4 h-4 flex-shrink-0">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
    </button>
  )

  const renderSubMenu = (
    key: string,
    label: string,
    icon: React.ReactNode,
    items: React.ReactNode[],
    disabled: boolean = false
  ) => (
    <div className="relative">
      <button
        onClick={() => toggleSubMenu(key)}
        disabled={disabled}
        className={cn(
          'w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors',
          disabled
            ? 'text-gray-400 cursor-not-allowed'
            : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
        )}
      >
        <span className="w-4 h-4 flex-shrink-0">{icon}</span>
        <span className="flex-1 text-left">{label}</span>
        <ChevronRight className="w-4 h-4" />
      </button>

      {subMenus[key] && (
        <div className="absolute left-full top-0 ml-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg p-1 z-50">
          {items}
        </div>
      )}
    </div>
  )

  if (!menu.visible) return null

  return (
    <div
      ref={menuRef}
      className={cn(
        'fixed z-50 w-60 bg-white border border-gray-200 rounded-lg shadow-xl p-1',
        className
      )}
      style={{
        left: menu.x,
        top: menu.y,
      }}
    >
      <div className="space-y-0.5">
        <div className="py-1 border-b border-gray-100">
          {renderMenuItem(<Copy className="w-4 h-4" />, '复制', handleCopy, !hasSelection, 'Ctrl+C')}
          {renderMenuItem(
            <ClipboardPaste className="w-4 h-4" />,
            '粘贴',
            handlePaste,
            false,
            'Ctrl+V'
          )}
          {renderMenuItem(
            <Move className="w-4 h-4" />,
            '复制到此处',
            handleCopyHere,
            !hasSelection
          )}
          {renderMenuItem(
            <Trash2 className="w-4 h-4" />,
            '删除',
            handleDelete,
            !hasSelection,
            'Delete'
          )}
        </div>

        <div className="py-1 border-b border-gray-100">
          {renderSubMenu(
            'order',
            '顺序',
            <Layers className="w-4 h-4" />,
            [
              renderSubMenuItem(
                <ChevronsUp className="w-4 h-4" />,
                '置顶',
                handleBringToFront,
                !hasSelection
              ),
              renderSubMenuItem(
                <ArrowUp className="w-4 h-4" />,
                '上移一层',
                handleBringForward,
                !hasSelection
              ),
              renderSubMenuItem(
                <ArrowDown className="w-4 h-4" />,
                '下移一层',
                handleSendBackward,
                !hasSelection
              ),
              renderSubMenuItem(
                <ChevronsDown className="w-4 h-4" />,
                '置底',
                handleSendToBack,
                !hasSelection
              ),
            ],
            !hasSelection
          )}
        </div>

        <div className="py-1 border-b border-gray-100">
          {renderMenuItem(
            <Group className="w-4 h-4" />,
            '成组',
            handleGroup,
            !hasMultipleSelection,
            'Ctrl+G'
          )}
          {renderMenuItem(
            <Ungroup className="w-4 h-4" />,
            '解组',
            handleUngroup,
            !hasGroupSelection,
            'Ctrl+Shift+G'
          )}
        </div>

        <div className="py-1 border-b border-gray-100">
          {renderMenuItem(
            menu.targetElement?.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />,
            menu.targetElement?.locked ? '解锁' : '锁定',
            handleToggleLock,
            !hasSelection,
            'Ctrl+L'
          )}
        </div>

        <div className="py-1">
          {renderSubMenu(
            'align',
            '对齐',
            <AlignCenter className="w-4 h-4" />,
            [
              renderSubMenuItem(
                <AlignLeft className="w-4 h-4" />,
                '左对齐',
                () => handleAlign('left'),
                !hasMultipleSelection
              ),
              renderSubMenuItem(
                <AlignCenter className="w-4 h-4" />,
                '水平居中',
                () => handleAlign('center-h'),
                !hasMultipleSelection
              ),
              renderSubMenuItem(
                <AlignRight className="w-4 h-4" />,
                '右对齐',
                () => handleAlign('right'),
                !hasMultipleSelection
              ),
              <div key="h-sep" className="my-1 border-t border-gray-100" />,
              renderSubMenuItem(
                <AlignStartVertical className="w-4 h-4" />,
                '顶部对齐',
                () => handleAlign('top'),
                !hasMultipleSelection
              ),
              renderSubMenuItem(
                <AlignCenterVertical className="w-4 h-4" />,
                '垂直居中',
                () => handleAlign('center-v'),
                !hasMultipleSelection
              ),
              renderSubMenuItem(
                <AlignEndVertical className="w-4 h-4" />,
                '底部对齐',
                () => handleAlign('bottom'),
                !hasMultipleSelection
              ),
            ],
            !hasMultipleSelection
          )}

          {renderSubMenu(
            'distribute',
            '分布',
            <MoveHorizontal className="w-4 h-4" />,
            [
              renderSubMenuItem(
                <MoveHorizontal className="w-4 h-4" />,
                '水平分布',
                () => handleDistribute('horizontal'),
                !hasTripleSelection
              ),
              renderSubMenuItem(
                <MoveVertical className="w-4 h-4" />,
                '垂直分布',
                () => handleDistribute('vertical'),
                !hasTripleSelection
              ),
            ],
            !hasTripleSelection
          )}
        </div>
      </div>
    </div>
  )
}

export default ContextMenu
