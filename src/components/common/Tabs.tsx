import React, { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface TabItem {
  key: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
}

interface TabsProps {
  tabs: TabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onChange?: (key: string) => void
  orientation?: 'horizontal' | 'vertical'
  variant?: 'line' | 'card' | 'pill'
  className?: string
  tabContentClassName?: string
  children: React.ReactNode | ((activeKey: string) => React.ReactNode)
}

const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeKey,
  defaultActiveKey,
  onChange,
  orientation = 'horizontal',
  variant = 'line',
  className,
  tabContentClassName,
  children,
}) => {
  const [internalActiveKey, setInternalActiveKey] = useState(
    activeKey ?? defaultActiveKey ?? tabs[0]?.key ?? ''
  )
  const tabListRef = useRef<HTMLDivElement>(null)
  const [indicatorStyle, setIndicatorStyle] = useState<React.CSSProperties>({})

  const currentActiveKey = activeKey ?? internalActiveKey

  useEffect(() => {
    if (activeKey !== undefined) {
      setInternalActiveKey(activeKey)
    }
  }, [activeKey])

  useEffect(() => {
    if (variant !== 'line' || !tabListRef.current) return

    const activeTabElement = tabListRef.current.querySelector<HTMLElement>(
      `[data-tab-key="${currentActiveKey}"]`
    )
    if (!activeTabElement) return

    if (orientation === 'horizontal') {
      setIndicatorStyle({
        left: activeTabElement.offsetLeft,
        width: activeTabElement.offsetWidth,
      })
    } else {
      setIndicatorStyle({
        top: activeTabElement.offsetTop,
        height: activeTabElement.offsetHeight,
      })
    }
  }, [currentActiveKey, orientation, variant])

  const handleTabClick = (key: string) => {
    const tab = tabs.find((t) => t.key === key)
    if (tab?.disabled) return

    if (activeKey === undefined) {
      setInternalActiveKey(key)
    }
    onChange?.(key)
  }

  const getTabListStyles = () => {
    if (orientation === 'horizontal') {
      return 'flex items-center border-b border-gray-200'
    }
    return 'flex flex-col border-r border-gray-200'
  }

  const getTabStyles = (tab: TabItem) => {
    const isActive = tab.key === currentActiveKey

    const baseStyles = cn(
      'relative px-4 py-2 text-sm font-medium transition-colors cursor-pointer',
      tab.disabled && 'opacity-50 cursor-not-allowed',
      !tab.disabled && 'hover:text-gray-900'
    )

    if (variant === 'line') {
      return cn(
        baseStyles,
        isActive ? 'text-blue-600' : 'text-gray-500',
        orientation === 'horizontal' ? 'px-4 py-3' : 'px-4 py-3 min-w-[120px]'
      )
    }

    if (variant === 'card') {
      return cn(
        baseStyles,
        'border border-gray-200 -mb-px',
        orientation === 'horizontal'
          ? 'rounded-t-lg border-b-0'
          : 'rounded-l-lg border-r-0',
        isActive
          ? 'bg-white text-blue-600 border-gray-200 z-10'
          : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
      )
    }

    if (variant === 'pill') {
      return cn(
        baseStyles,
        'rounded-full',
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-600 hover:bg-gray-100'
      )
    }

    return baseStyles
  }

  const renderContent = () => {
    if (typeof children === 'function') {
      return children(currentActiveKey)
    }
    return React.Children.map(children, (child) => {
      if (React.isValidElement(child) && child.props.tabKey === currentActiveKey) {
        return child
      }
      return null
    })
  }

  return (
    <div
      className={cn(
        orientation === 'horizontal' ? 'flex flex-col' : 'flex flex-row',
        className
      )}
    >
      <div
        ref={tabListRef}
        role="tablist"
        className={cn('relative', getTabListStyles())}
      >
        {tabs.map((tab) => (
          <div
            key={tab.key}
            role="tab"
            aria-selected={tab.key === currentActiveKey}
            data-tab-key={tab.key}
            onClick={() => handleTabClick(tab.key)}
            className={getTabStyles(tab)}
          >
            <div className="flex items-center gap-2">
              {tab.icon}
              <span>{tab.label}</span>
            </div>
          </div>
        ))}
        {variant === 'line' && (
          <div
            className={cn(
              'absolute bg-blue-600 transition-all duration-300',
              orientation === 'horizontal'
                ? 'bottom-0 h-0.5'
                : 'right-0 w-0.5'
            )}
            style={indicatorStyle}
          />
        )}
      </div>
      <div
        role="tabpanel"
        className={cn(
          'flex-1',
          orientation === 'horizontal' ? 'pt-4' : 'pl-4',
          tabContentClassName
        )}
      >
        {renderContent()}
      </div>
    </div>
  )
}

interface TabPaneProps {
  tabKey: string
  children: React.ReactNode
  className?: string
}

export const TabPane: React.FC<TabPaneProps> = ({ children, className }) => {
  return <div className={className}>{children}</div>
}

export default Tabs
