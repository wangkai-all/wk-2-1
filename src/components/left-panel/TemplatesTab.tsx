import React, { useState, useEffect } from 'react'
import { Search, LayoutTemplate, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTemplateStore, useElementStore } from '@/stores'
import type { Template, Work } from '@/types'
import Input from '../common/Input'
import Select from '../common/Select'

interface TemplatesTabProps {
  currentWork?: Work | null
  onApplyTemplate?: (work: Work) => void
}

const TemplatesTab: React.FC<TemplatesTabProps> = ({ currentWork, onApplyTemplate }) => {
  const { templates, loading, loadTemplates, applyTemplate } = useTemplateStore()
  const { currentWork: storeWork } = useElementStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const work = currentWork ?? storeWork

  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  const categories = [
    { value: 'all', label: '全部' },
    { value: '社交媒体', label: '社交媒体' },
    { value: '名片', label: '名片' },
    { value: '海报', label: '海报' },
  ]

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = activeCategory === 'all' || template.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const groupedTemplates = filteredTemplates.reduce((acc, template) => {
    const category = template.category
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(template)
    return acc
  }, {} as Record<string, Template[]>)

  const handleApplyTemplate = (template: Template) => {
    if (!work) return
    const newWork = applyTemplate(template.id, work)
    onApplyTemplate?.(newWork)
  }

  const getTemplatePreviewStyle = (template: Template): React.CSSProperties => {
    const aspectRatio = template.width / template.height
    const maxWidth = 120
    const maxHeight = 160
    let width: number
    let height: number

    if (aspectRatio > maxWidth / maxHeight) {
      width = maxWidth
      height = maxWidth / aspectRatio
    } else {
      height = maxHeight
      width = maxHeight * aspectRatio
    }

    return {
      width,
      height,
      backgroundColor: template.artboard.backgroundColor,
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-sm text-gray-500">加载模板中...</p>
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="mb-4">
        <Input
          placeholder="搜索模板..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          icon={<Search className="w-4 h-4" />}
        />
      </div>

      <div className="mb-4">
        <Select
          value={activeCategory}
          onChange={setActiveCategory}
          options={categories}
        />
      </div>

      <div className="space-y-6">
        {Object.entries(groupedTemplates).map(([category, categoryTemplates]) => (
          <div key={category}>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4 text-gray-500" />
              {category}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {categoryTemplates.map((template) => (
                <div
                  key={template.id}
                  onClick={() => handleApplyTemplate(template)}
                  className={cn(
                    'group cursor-pointer rounded-xl overflow-hidden border border-gray-200 hover:border-blue-400 transition-all duration-200',
                    'hover:shadow-md hover:-translate-y-0.5'
                  )}
                >
                  <div className="bg-gray-100 p-3 flex items-center justify-center">
                    <div
                      style={getTemplatePreviewStyle(template)}
                      className="rounded shadow-sm overflow-hidden"
                    >
                      <div
                        className="w-full h-full"
                        style={{ backgroundColor: template.artboard.backgroundColor }}
                      />
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-sm font-medium text-gray-900 truncate">{template.name}</p>
                    <p className="text-xs text-gray-500">
                      {template.width} × {template.height}px
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {Object.keys(groupedTemplates).length === 0 && (
          <div className="text-center py-12">
            <LayoutTemplate className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">没有找到匹配的模板</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default TemplatesTab
