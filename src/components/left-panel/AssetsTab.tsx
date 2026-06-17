import React, { useState, useEffect, useRef } from 'react'
import { Upload, Image as ImageIcon, Layout, FolderOpen, Loader2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { assetRepository } from '@/storage'
import { useElementStore } from '@/stores'
import type { Asset, ImageElement } from '@/types'
import { generateId } from '@/utils'

type AssetType = 'all' | 'image' | 'icon'

const AssetsTab: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [activeType, setActiveType] = useState<AssetType>('all')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { addElement } = useElementStore()

  const loadAssets = async () => {
    setLoading(true)
    try {
      const imageAssets = await assetRepository.getAssetsByType('image')
      const iconAssets = await assetRepository.getAssetsByType('icon')
      setAssets([...imageAssets, ...iconAssets])
    } catch (error) {
      console.error('Failed to load assets:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAssets()
  }, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const reader = new FileReader()
        const dataUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })

        const asset: Asset = {
          id: generateId(),
          name: file.name,
          type: 'image',
          category: '上传',
          url: dataUrl,
          createdAt: Date.now(),
        }

        await assetRepository.saveAsset(asset)
      }
      await loadAssets()
    } catch (error) {
      console.error('Failed to upload assets:', error)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDeleteAsset = async (e: React.MouseEvent, assetId: string) => {
    e.stopPropagation()
    try {
      await assetRepository.deleteAsset(assetId)
      await loadAssets()
    } catch (error) {
      console.error('Failed to delete asset:', error)
    }
  }

  const handleUseAsset = (asset: Asset) => {
    if (asset.type === 'image') {
      addElement({
        type: 'image',
        name: asset.name,
        x: 100,
        y: 100,
        width: 200,
        height: 200,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        flippedX: false,
        flippedY: false,
        src: asset.url,
        assetId: asset.id,
        filters: {
          brightness: 100,
          contrast: 100,
          saturate: 100,
          grayscale: 0,
          sepia: 0,
          hueRotate: 0,
          blur: 0,
        },
        objectFit: 'cover',
      } as Omit<ImageElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>)
    }
  }

  const filteredAssets = activeType === 'all'
    ? assets
    : assets.filter((a) => a.type === activeType)

  const typeTabs: { key: AssetType; label: string; icon: React.ReactNode }[] = [
    { key: 'all', label: '全部', icon: <FolderOpen className="w-4 h-4" /> },
    { key: 'image', label: '图片', icon: <ImageIcon className="w-4 h-4" /> },
    { key: 'icon', label: '图标', icon: <Layout className="w-4 h-4" /> },
  ]

  return (
    <div className="p-4">
      <div className="mb-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-colors',
            uploading && 'opacity-50 cursor-wait'
          )}
        >
          {uploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-600">上传中...</span>
            </>
          ) : (
            <>
              <Upload className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-600">上传图片/素材</span>
            </>
          )}
        </button>
      </div>

      <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1">
        {typeTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveType(tab.key)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-sm font-medium rounded-md transition-colors',
              activeType === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
          <p className="text-sm text-gray-500">加载素材中...</p>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">暂无素材</p>
          <p className="text-xs text-gray-400 mt-1">点击上方按钮上传素材</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              onClick={() => handleUseAsset(asset)}
              className="group relative rounded-xl overflow-hidden border border-gray-200 cursor-pointer hover:border-blue-400 transition-all duration-200"
            >
              <div className="aspect-square bg-gray-100">
                {asset.type === 'image' ? (
                  <img
                    src={asset.url}
                    alt={asset.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Layout className="w-8 h-8 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="p-2">
                <p className="text-xs font-medium text-gray-900 truncate">{asset.name}</p>
              </div>
              <button
                onClick={(e) => handleDeleteAsset(e, asset.id)}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AssetsTab
