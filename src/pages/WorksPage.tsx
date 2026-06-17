import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Edit3,
  Trash2,
  Download,
  MoreHorizontal,
  Plus,
  FolderOpen,
} from 'lucide-react';
import type { Work } from '@/types';
import { worksRepository } from '@/storage';
import { exportEngine } from '@/engines';
import { cn } from '@/lib/utils';

export default function WorksPage() {
  const navigate = useNavigate();
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredWorkId, setHoveredWorkId] = useState<string | null>(null);
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const [renamingWorkId, setRenamingWorkId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  useEffect(() => {
    loadWorks();
  }, []);

  const loadWorks = async () => {
    setLoading(true);
    try {
      const allWorks = await worksRepository.getAllWorks();
      setWorks(allWorks);
    } finally {
      setLoading(false);
    }
  };

  const handleRename = async (work: Work) => {
    if (!newName.trim()) return;
    try {
      const updatedWork = { ...work, name: newName.trim(), updatedAt: Date.now() };
      await worksRepository.saveWork(updatedWork);
      setWorks(works.map(w => w.id === work.id ? updatedWork : w));
    } catch (error) {
      console.error('Failed to rename work:', error);
    } finally {
      setRenamingWorkId(null);
      setNewName('');
      setMenuOpenFor(null);
    }
  };

  const handleDelete = async (workId: string) => {
    setDeletingId(workId);
    try {
      await worksRepository.deleteWork(workId);
      setWorks(works.filter(w => w.id !== workId));
    } catch (error) {
      console.error('Failed to delete work:', error);
    } finally {
      setDeletingId(null);
      setMenuOpenFor(null);
    }
  };

  const handleExport = async (work: Work) => {
    if (work.artboards.length === 0) return;
    
    const activeArtboard = work.artboards.find(a => a.id === work.activeArtboardId) || work.artboards[0];
    
    setExportingId(work.id);
    try {
      const dataUrl = await exportEngine.exportPNG(activeArtboard, { scale: 2, filename: `${work.name}.png` });
      const link = document.createElement('a');
      link.download = `${work.name}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to export work:', error);
    } finally {
      setExportingId(null);
      setMenuOpenFor(null);
    }
  };

  const startRenaming = (work: Work) => {
    setRenamingWorkId(work.id);
    setNewName(work.name);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
                <h1 className="text-xl font-bold text-slate-900">我的作品</h1>
                <p className="text-sm text-slate-500">管理你创建的所有设计</p>
              </div>
            </div>
            <Link
              to="/designer"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl hover:shadow-indigo-500/30"
            >
              <Plus className="h-4 w-4" />
              新建设计
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          </div>
        ) : works.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {works.map((work) => (
              <div
                key={work.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-1 hover:shadow-xl"
                onMouseEnter={() => setHoveredWorkId(work.id)}
                onMouseLeave={() => {
                  setHoveredWorkId(null);
                  if (menuOpenFor === work.id) setMenuOpenFor(null);
                }}
              >
                <Link
                  to={`/designer/${work.id}`}
                  className="relative block aspect-[4/3] overflow-hidden bg-slate-100"
                >
                  {work.thumbnail ? (
                    <img
                      src={work.thumbnail}
                      alt={work.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
                      <FileText className="h-16 w-16 text-indigo-300" />
                    </div>
                  )}

                  {hoveredWorkId === work.id && !renamingWorkId && (
                    <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/40 transition-opacity">
                      <Link
                        to={`/designer/${work.id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg transition-transform hover:scale-105"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Edit3 className="h-4 w-4 text-indigo-500" />
                        编辑
                      </Link>
                    </div>
                  )}
                </Link>

                <div className="p-4">
                  {renamingWorkId === work.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRename(work);
                          if (e.key === 'Escape') {
                            setRenamingWorkId(null);
                            setNewName('');
                          }
                        }}
                        className="flex-1 rounded-lg border border-indigo-500 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        autoFocus
                      />
                      <button
                        onClick={() => handleRename(work)}
                        className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-600"
                      >
                        确定
                      </button>
                      <button
                        onClick={() => {
                          setRenamingWorkId(null);
                          setNewName('');
                        }}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">{work.name}</h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(work.updatedAt)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {work.artboards.length} 个画板
                        </p>
                      </div>
                      <div className="relative ml-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpenFor(menuOpenFor === work.id ? null : work.id);
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {menuOpenFor === work.id && (
                          <div
                            className="absolute right-0 top-full z-10 mt-1 w-36 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() => navigate(`/designer/${work.id}`)}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <Edit3 className="h-4 w-4" />
                              编辑
                            </button>
                            <button
                              onClick={() => startRenaming(work)}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                            >
                              <Edit3 className="h-4 w-4" />
                              重命名
                            </button>
                            <button
                              onClick={() => handleExport(work)}
                              disabled={exportingId === work.id}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                              {exportingId === work.id ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
                              导出
                            </button>
                            <div className="my-1 h-px bg-slate-100" />
                            <button
                              onClick={() => handleDelete(work.id)}
                              disabled={deletingId === work.id}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === work.id ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                              删除
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
              <FolderOpen className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="mt-6 text-xl font-semibold text-slate-900">暂无作品</h3>
            <p className="mt-2 text-slate-500">开始创建你的第一个设计作品吧</p>
            <div className="mt-8 flex items-center justify-center gap-4">
              <Link
                to="/designer"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl"
              >
                <Plus className="h-4 w-4" />
                创建设计
              </Link>
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <FileText className="h-4 w-4" />
                浏览模板
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
