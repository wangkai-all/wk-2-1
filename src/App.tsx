import { useEffect, useState, Component, ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from '@/pages/HomePage';
import DesignerPage from '@/pages/DesignerPage';
import TemplatesPage from '@/pages/TemplatesPage';
import WorksPage from '@/pages/WorksPage';
import { initDB } from '@/storage';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-8">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="mt-6 text-xl font-bold text-slate-900">出现错误</h2>
            <p className="mt-2 text-slate-600">
              {this.state.error?.message || '应用程序遇到了意外错误'}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl"
              >
                <RefreshCw className="h-4 w-4" />
                返回首页
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppInitializer({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const initialize = async () => {
      try {
        await initDB();
        setLoading(false);
      } catch (err) {
        console.error('Failed to initialize database:', err);
        setError(err instanceof Error ? err : new Error('初始化失败'));
        setLoading(false);
      }
    };

    initialize();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-lg font-medium text-slate-600">正在加载...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 p-8">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="mt-6 text-xl font-bold text-slate-900">初始化失败</h2>
          <p className="mt-2 text-slate-600">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl"
          >
            <RefreshCw className="h-4 w-4" />
            重试
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInitializer>
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/designer/:workId?" element={<DesignerPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/works" element={<WorksPage />} />
            <Route
              path="*"
              element={
                <div className="flex h-screen items-center justify-center bg-slate-50">
                  <div className="text-center">
                    <h1 className="text-6xl font-bold text-slate-200">404</h1>
                    <h2 className="mt-4 text-xl font-semibold text-slate-700">页面未找到</h2>
                    <p className="mt-2 text-slate-500">你访问的页面不存在</p>
                  </div>
                </div>
              }
            />
          </Routes>
        </Router>
      </AppInitializer>
    </ErrorBoundary>
  );
}
