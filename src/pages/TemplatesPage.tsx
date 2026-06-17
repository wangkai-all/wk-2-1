import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  LayoutTemplate,
  Search,
  Filter,
  FileText,
  Sparkles,
  Check,
} from 'lucide-react';
import type { Template, Work, Artboard } from '@/types';
import { builtInTemplates } from '@/data/templates';
import { sizePresets } from '@/constants';
import { worksRepository } from '@/storage';
import { generateId } from '@/utils';
import { cn } from '@/lib/utils';

const categories = ['全部', '社交媒体', '海报', '名片'];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeSize, setActiveSize] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);
  const [creating, setCreating] = useState<string | null>(null);

  const filteredTemplates = useMemo(() => {
    return builtInTemplates.filter(template => {
      const matchesCategory = activeCategory === '全部' || template.category === activeCategory;
      const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      let matchesSize = true;
      if (activeSize) {
        const sizePreset = sizePresets.find(s => s.name === activeSize);
        if (sizePreset) {
          matchesSize = template.width === sizePreset.width && template.height === sizePreset.height;
        }
      }

      return matchesCategory && matchesSearch && matchesSize;
    });
  }, [activeCategory, activeSize, searchQuery]);

  const createWorkFromTemplate = async (template: Template) => {
    setCreating(template.id);
    try {
      const artboardId = generateId();
      const artboard: Artboard = {
        ...template.artboard,
        id: artboardId,
        elements: template.artboard.elements.map(el => ({
          ...el,
          id: generateId(),
        })),
      };

      const now = Date.now();
      const work: Work = {
        id: generateId(),
        name: template.name,
        thumbnail: '',
        artboards: [artboard],
        activeArtboardId: artboardId,
        zoom: 1,
        panX: 0,
        panY: 0,
        selectedElementIds: [],
        gridVisible: true,
        snapEnabled: true,
        guidesEnabled: true,
        createdAt: now,
        updatedAt: now,
      };

      await worksRepository.saveWork(work);
      navigate(`/designer/${work.id}`);
    } catch (error) {
      console.error('Failed to create work from template:', error);
    } finally {
      setCreating(null);
    }
  };

  const formatSize = (width: number, height: number) => {
    return `${width} × ${height} px`;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-slate-900">模板中心</h1>
                <p className="text-sm text-slate-500">选择模板快速开始创作</p>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="搜索模板..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-4 w-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">分类筛选</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                  activeCategory === category
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                )}
              >
                {category}
                {activeCategory === category && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <LayoutTemplate className="h-4 w-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">尺寸筛选</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveSize(null)}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                activeSize === null
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              )}
            >
              全部尺寸
              {activeSize === null && <Check className="h-4 w-4" />}
            </button>
            {sizePresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => setActiveSize(preset.name)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                  activeSize === preset.name
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                )}
              >
                {preset.name}
                {activeSize === preset.name && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </div>

        {filteredTemplates.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-1 hover:shadow-xl"
                onMouseEnter={() => setHoveredTemplate(template.id)}
                onMouseLeave={() => setHoveredTemplate(null)}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  {template.thumbnail ? (
                    <img
                      src={template.thumbnail}
                      alt={template.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center"
                      style={{ backgroundColor: template.artboard.backgroundColor }}
                    >
                      <div
                        className="relative overflow-hidden shadow-lg"
                        style={{
                          width: Math.min(template.width * 0.3, 200),
                          height: Math.min(template.height * 0.3, 200),
                          backgroundColor: template.artboard.backgroundColor,
                        }}
                      >
                        {template.artboard.elements.slice(0, 3).map((el, idx) => {
                          const hasFill = 'fill' in el;
                          const fillColor = hasFill && el.fill?.type === 'solid' ? el.fill.color : '#94a3b8';
                          const isCircle = el.type === 'shape' && (el as any).shapeType === 'circle';
                          return (
                            <div
                              key={idx}
                              className="absolute"
                              style={{
                                left: `${(el.x / template.width) * 100}%`,
                                top: `${(el.y / template.height) * 100}%`,
                                width: `${(el.width / template.width) * 100}%`,
                                height: `${(el.height / template.height) * 100}%`,
                                backgroundColor: fillColor,
                                borderRadius: isCircle ? '50%' : '0',
                                opacity: 0.8,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {hoveredTemplate === template.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity">
                      <button
                        onClick={() => createWorkFromTemplate(template)}
                        disabled={creating === template.id}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg transition-transform hover:scale-105 disabled:opacity-50"
                      >
                        {creating === template.id ? (
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                        ) : (
                          <Sparkles className="h-4 w-4 text-indigo-500" />
                        )}
                        {creating === template.id ? '创建中...' : '使用模板'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{template.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatSize(template.width, template.height)}
                      </p>
                    </div>
                    <span className="ml-2 inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                      {template.category}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {template.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-slate-900">暂无匹配的模板</h3>
            <p className="mt-2 text-slate-500">尝试更换筛选条件或搜索关键词</p>
            <button
              onClick={() => {
                setActiveCategory('全部');
                setActiveSize(null);
                setSearchQuery('');
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl"
            >
              重置筛选
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
