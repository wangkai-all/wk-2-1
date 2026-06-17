import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Magnet,
  LayoutTemplate,
  Palette,
  Download,
  HardDrive,
  Sparkles,
  ArrowRight,
  FileText,
  Plus,
} from 'lucide-react';
import type { Work } from '@/types';
import { worksRepository } from '@/storage';
import { cn } from '@/lib/utils';

const features = [
  {
    icon: Layers,
    title: '多元素支持',
    description: '文字、图片、形状、图标、二维码等丰富元素类型',
  },
  {
    icon: Magnet,
    title: '智能对齐',
    description: '自动吸附对齐，像素级精准定位',
  },
  {
    icon: LayoutTemplate,
    title: '模板系统',
    description: '内置精美模板，一键套用快速创作',
  },
  {
    icon: Palette,
    title: '品牌套件',
    description: '自定义品牌色彩和字体，保持设计一致性',
  },
  {
    icon: Download,
    title: '多格式导出',
    description: '支持 PNG、JPG、SVG、PDF 多种格式导出',
  },
  {
    icon: HardDrive,
    title: '本地存储',
    description: '所有数据保存在本地，隐私安全无忧',
  },
];

export default function HomePage() {
  const [recentWorks, setRecentWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecentWorks();
  }, []);

  const loadRecentWorks = async () => {
    try {
      const works = await worksRepository.getAllWorks();
      setRecentWorks(works.slice(0, 6));
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">海报设计器</span>
          </div>
          <nav className="flex items-center gap-6">
            <Link to="/templates" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              模板中心
            </Link>
            <Link to="/works" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              我的作品
            </Link>
            <Link
              to="/designer"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl hover:shadow-indigo-500/30"
            >
              <Plus className="h-4 w-4" />
              开始创作
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden py-20">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/50 to-transparent" />
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-gradient-to-br from-indigo-400/20 to-purple-400/20 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-gradient-to-br from-purple-400/20 to-pink-400/20 blur-3xl" />
          
          <div className="relative mx-auto max-w-5xl px-6 text-center">
            <h1 className="bg-gradient-to-r from-slate-900 via-indigo-800 to-purple-800 bg-clip-text text-6xl font-bold tracking-tight text-transparent">
              海报设计器
            </h1>
            <p className="mt-6 text-xl text-slate-600">
              纯前端、离线可用、零成本的专业设计工具
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                to="/designer"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-indigo-500/30 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/40"
              >
                <Plus className="h-5 w-5" />
                开始创作
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-8 py-4 text-lg font-semibold text-slate-700 transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <LayoutTemplate className="h-5 w-5" />
                浏览模板
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900">强大功能，简单操作</h2>
              <p className="mt-3 text-lg text-slate-600">
                专业级设计能力，人人都能轻松上手
              </p>
            </div>
            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="group rounded-2xl border border-slate-200 bg-white p-8 transition-all hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 text-xl font-semibold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-slate-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-white">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">最近作品</h2>
                <p className="mt-2 text-slate-600">继续编辑你之前的设计</p>
              </div>
              <Link
                to="/works"
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                查看全部
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loading ? (
              <div className="mt-12 flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
              </div>
            ) : recentWorks.length > 0 ? (
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {recentWorks.map((work) => (
                  <Link
                    key={work.id}
                    to={`/designer/${work.id}`}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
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
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-slate-900 truncate">{work.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatDate(work.updatedAt)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-12 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="mt-4 text-lg font-medium text-slate-900">暂无作品</h3>
                <p className="mt-2 text-slate-500">开始创建你的第一个设计吧</p>
                <Link
                  to="/designer"
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl"
                >
                  <Plus className="h-4 w-4" />
                  开始创作
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-slate-500">
          <p>海报设计器 · 纯前端 · 离线可用 · 数据本地存储</p>
        </div>
      </footer>
    </div>
  );
}
