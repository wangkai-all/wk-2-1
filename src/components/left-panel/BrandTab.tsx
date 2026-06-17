import React, { useState, useEffect } from 'react'
import { Plus, Palette, Edit3, Trash2, Check, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useBrandStore, useElementStore } from '@/stores'
import type { Brand } from '@/types'
import Button from '../common/Button'
import Modal from '../common/Modal'
import Input from '../common/Input'
import ColorPicker from '../common/ColorPicker'

const BrandTab: React.FC = () => {
  const { brands, activeBrandId, loading, loadBrands, saveBrand, deleteBrand, setActiveBrand, applyBrandToElement } =
    useBrandStore()
  const { selectedIds } = useElementStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    primaryColor: '#3B82F6',
    secondaryColor: '#8B5CF6',
    accentColors: ['#10B981', '#F59E0B', '#EF4444'],
    fonts: ['Inter', 'Arial'],
    logos: [] as string[],
  })

  useEffect(() => {
    loadBrands()
  }, [loadBrands])

  const handleAddBrand = () => {
    setEditingBrand(null)
    setFormData({
      name: '',
      primaryColor: '#3B82F6',
      secondaryColor: '#8B5CF6',
      accentColors: ['#10B981', '#F59E0B', '#EF4444'],
      fonts: ['Inter', 'Arial'],
      logos: [],
    })
    setIsModalOpen(true)
  }

  const handleEditBrand = (brand: Brand) => {
    setEditingBrand(brand)
    setFormData({
      name: brand.name,
      primaryColor: brand.primaryColor,
      secondaryColor: brand.secondaryColor,
      accentColors: [...brand.accentColors],
      fonts: [...brand.fonts],
      logos: [...brand.logos],
    })
    setIsModalOpen(true)
  }

  const handleSaveBrand = async () => {
    if (!formData.name.trim()) return

    try {
      if (editingBrand) {
        await saveBrand({
          ...editingBrand,
          ...formData,
        })
      } else {
        await saveBrand(formData)
      }
      setIsModalOpen(false)
    } catch (error) {
      console.error('Failed to save brand:', error)
    }
  }

  const handleDeleteBrand = async (id: string) => {
    try {
      await deleteBrand(id)
    } catch (error) {
      console.error('Failed to delete brand:', error)
    }
  }

  const handleApplyBrand = (brand: Brand) => {
    setActiveBrand(brand.id)
    if (selectedIds.length > 0) {
      selectedIds.forEach((id) => applyBrandToElement(id))
    }
  }

  const handleAccentColorChange = (index: number, color: string) => {
    const newAccentColors = [...formData.accentColors]
    newAccentColors[index] = color
    setFormData({ ...formData, accentColors: newAccentColors })
  }

  const handleAddAccentColor = () => {
    if (formData.accentColors.length < 6) {
      setFormData({
        ...formData,
        accentColors: [...formData.accentColors, '#6B7280'],
      })
    }
  }

  const handleRemoveAccentColor = (index: number) => {
    if (formData.accentColors.length > 1) {
      const newAccentColors = formData.accentColors.filter((_, i) => i !== index)
      setFormData({ ...formData, accentColors: newAccentColors })
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-sm text-gray-500">加载品牌套件中...</p>
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">品牌套件</h3>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={handleAddBrand}
        >
          新建
        </Button>
      </div>

      {brands.length === 0 ? (
        <div className="text-center py-12">
          <Palette className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">暂无品牌套件</p>
          <p className="text-xs text-gray-400 mt-1">点击上方按钮创建品牌套件</p>
        </div>
      ) : (
        <div className="space-y-3">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className={cn(
                'p-4 border rounded-xl transition-all duration-200 cursor-pointer',
                activeBrandId === brand.id
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-200 hover:border-gray-300'
              )}
              onClick={() => handleApplyBrand(brand)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{brand.name}</h4>
                  {activeBrandId === brand.id && (
                    <span className="text-xs text-blue-600 flex items-center gap-1 mt-1">
                      <Check className="w-3 h-3" />
                      已激活
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleEditBrand(brand)
                    }}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteBrand(brand.id)
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-1 mb-2">
                <div
                  className="w-8 h-8 rounded-lg border border-gray-200"
                  style={{ backgroundColor: brand.primaryColor }}
                  title="主色"
                />
                <div
                  className="w-8 h-8 rounded-lg border border-gray-200"
                  style={{ backgroundColor: brand.secondaryColor }}
                  title="辅助色"
                />
                {brand.accentColors.slice(0, 3).map((color, index) => (
                  <div
                    key={index}
                    className="w-8 h-8 rounded-lg border border-gray-200"
                    style={{ backgroundColor: color }}
                    title={`强调色 ${index + 1}`}
                  />
                ))}
              </div>
              {brand.fonts.length > 0 && (
                <div className="text-xs text-gray-500">字体: {brand.fonts.join(', ')}</div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBrand ? '编辑品牌套件' : '新建品牌套件'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="品牌名称"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="输入品牌名称"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">主色调</label>
            <ColorPicker
              value={{ type: 'solid', color: formData.primaryColor }}
              onChange={(fill) =>
                fill.type === 'solid' && setFormData({ ...formData, primaryColor: fill.color })
              }
              showGradient={false}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">辅助色</label>
            <ColorPicker
              value={{ type: 'solid', color: formData.secondaryColor }}
              onChange={(fill) =>
                fill.type === 'solid' && setFormData({ ...formData, secondaryColor: fill.color })
              }
              showGradient={false}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">强调色</label>
              <button
                onClick={handleAddAccentColor}
                disabled={formData.accentColors.length >= 6}
                className="text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                + 添加
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.accentColors.map((color, index) => (
                <div key={index} className="relative">
                  <ColorPicker
                    value={{ type: 'solid', color }}
                    onChange={(fill) =>
                      fill.type === 'solid' && handleAccentColorChange(index, fill.color)
                    }
                    showGradient={false}
                    className="w-24"
                  />
                  {formData.accentColors.length > 1 && (
                    <button
                      onClick={() => handleRemoveAccentColor(index)}
                      className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs flex items-center justify-center"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">字体 (逗号分隔)</label>
            <Input
              value={formData.fonts.join(', ')}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fonts: e.target.value.split(',').map((f) => f.trim()).filter(Boolean),
                })
              }
              placeholder="Inter, Arial, Microsoft YaHei"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              取消
            </Button>
            <Button variant="primary" onClick={handleSaveBrand}>
              {editingBrand ? '保存修改' : '创建品牌'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default BrandTab
