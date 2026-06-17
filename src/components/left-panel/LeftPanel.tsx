import React, { useState } from 'react'
import { Layers, Box, LayoutTemplate, FolderOpen, Palette } from 'lucide-react'
import { cn } from '@/lib/utils'
import Tabs, { TabPane } from '../common/Tabs'
import ElementsTab from './ElementsTab'
import TemplatesTab from './TemplatesTab'
import AssetsTab from './AssetsTab'
import BrandTab from './BrandTab'
import LayersTab from './LayersTab'

interface LeftPanelProps {
  className?: string
}

const LeftPanel: React.FC<LeftPanelProps> = ({ className }) => {
  const [activeTab, setActiveTab] = useState('elements')

  const tabs = [
    { key: 'elements', label: '元素', icon: <Box className="w-4 h-4" /> },
    { key: 'templates', label: '模板', icon: <LayoutTemplate className="w-4 h-4" /> },
    { key: 'assets', label: '素材', icon: <FolderOpen className="w-4 h-4" /> },
    { key: 'brand', label: '品牌', icon: <Palette className="w-4 h-4" /> },
    { key: 'layers', label: '图层', icon: <Layers className="w-4 h-4" /> },
  ]

  return (
    <div
      className={cn(
        'w-72 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden',
        className
      )}
    >
      <Tabs
        tabs={tabs}
        activeKey={activeTab}
        onChange={setActiveTab}
        orientation="horizontal"
        variant="line"
        className="flex-1 flex flex-col"
        tabContentClassName="flex-1 overflow-auto"
      >
        <TabPane tabKey="elements">
          <ElementsTab />
        </TabPane>
        <TabPane tabKey="templates">
          <TemplatesTab />
        </TabPane>
        <TabPane tabKey="assets">
          <AssetsTab />
        </TabPane>
        <TabPane tabKey="brand">
          <BrandTab />
        </TabPane>
        <TabPane tabKey="layers">
          <LayersTab />
        </TabPane>
      </Tabs>
    </div>
  )
}

export default LeftPanel
