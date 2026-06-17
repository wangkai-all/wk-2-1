import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Download, Undo, Redo, Settings, Home, Grid, Magnet, Ruler } from 'lucide-react';
import type { Work, Artboard } from '@/types';
import { worksRepository } from '@/storage';
import { useElementStore } from '@/stores';
import { useCanvasStore } from '@/stores/canvasStore';
import { useHistoryStore } from '@/stores/historyStore';
import { builtInTemplates } from '@/data/templates';
import { shortcuts } from '@/constants';
import { generateId } from '@/utils';
import { exportEngine } from '@/engines';
import { cn } from '@/lib/utils';

const AUTO_SAVE_DELAY = 3000;

function Toolbar({ work, onSave, onExport, onUndo, onRedo, canUndo, canRedo }: {
  work: Work | null;
  onSave: () => void;
  onExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}) {
  const navigate = useNavigate();
  const { gridVisible, snapEnabled, guidesEnabled, toggleGrid, toggleSnap, toggleGuides } = useCanvasStore();

  return (
    <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          title="返回首页"
        >
          <Home className="h-5 w-5" />
        </button>
        <button
          onClick={() => navigate('/works')}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          title="我的作品"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="h-6 w-px bg-slate-200" />
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-900">{work?.name || '未命名作品'}</span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
            canUndo ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900' : 'text-slate-300 cursor-not-allowed'
          )}
          title="撤销 (Ctrl+Z)"
        >
          <Undo className="h-5 w-5" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
            canRedo ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900' : 'text-slate-300 cursor-not-allowed'
          )}
          title="重做 (Ctrl+Shift+Z)"
        >
          <Redo className="h-5 w-5" />
        </button>
        <div className="mx-2 h-6 w-px bg-slate-200" />
        <button
          onClick={toggleGrid}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
            gridVisible ? 'bg-indigo-100 text-indigo-600' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          )}
          title="网格"
        >
          <Grid className="h-5 w-5" />
        </button>
        <button
          onClick={toggleSnap}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
            snapEnabled ? 'bg-indigo-100 text-indigo-600' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          )}
          title="吸附对齐"
        >
          <Magnet className="h-5 w-5" />
        </button>
        <button
          onClick={toggleGuides}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
            guidesEnabled ? 'bg-indigo-100 text-indigo-600' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          )}
          title="参考线"
        >
          <Ruler className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          title="保存 (Ctrl+S)"
        >
          <Save className="h-4 w-4" />
          保存
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl hover:shadow-indigo-500/30"
          title="导出 (Ctrl+E)"
        >
          <Download className="h-4 w-4" />
          导出
        </button>
        <button
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          title="设置"
        >
          <Settings className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function LeftPanel() {
  return (
    <div className="flex w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="text-sm font-semibold text-slate-900">元素库</h3>
        <div className="mt-4 space-y-2">
          <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
            <p className="text-sm text-slate-500">元素面板占位</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Canvas({ work }: { work: Work | null }) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const { zoom, panX, panY, gridVisible } = useCanvasStore();
  const { elements } = useElementStore();

  if (!work || work.artboards.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center bg-slate-100">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  const activeArtboard = work.artboards.find(a => a.id === work.activeArtboardId);

  if (!activeArtboard) {
    return (
      <div className="flex flex-1 items-center justify-center bg-slate-100">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-600">没有活动画板</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 overflow-hidden bg-slate-100">
      <div
        ref={canvasRef}
        className="absolute inset-0 overflow-auto"
        style={{
          backgroundImage: gridVisible
            ? 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)'
            : 'none',
          backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
          backgroundPosition: `${panX}px ${panY}px`,
        }}
      >
        <div
          className="absolute origin-top-left"
          style={{
            transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
          }}
        >
          <div
            className="relative shadow-2xl"
            style={{
              width: activeArtboard.width,
              height: activeArtboard.height,
              backgroundColor: activeArtboard.backgroundColor,
            }}
          >
            {elements.map(element => (
              <div
                key={element.id}
                className="absolute"
                style={{
                  left: element.x,
                  top: element.y,
                  width: element.width,
                  height: element.height,
                  opacity: element.opacity,
                  transform: `rotate(${element.rotation}deg)`,
                  zIndex: element.zIndex,
                }}
              >
                {element.type === 'text' && (
                  <div
                    style={{
                      fontSize: element.fontSize,
                      fontWeight: element.fontWeight,
                      fontFamily: element.fontFamily,
                      color: element.fill.type === 'solid' ? element.fill.color : 'inherit',
                      textAlign: element.textAlign,
                    }}
                  >
                    {element.content}
                  </div>
                )}
                {element.type === 'shape' && (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      backgroundColor: element.fill.type === 'solid' ? element.fill.color : 'transparent',
                      borderRadius: element.shapeType === 'circle' || element.shapeType === 'ellipse' ? '50%' : '0',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PropertyPanel() {
  const { selectedIds, elements } = useElementStore();
  const selectedElement = elements.find(e => e.id === selectedIds[0]);

  return (
    <div className="flex w-72 flex-col border-l border-slate-200 bg-white">
      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="text-sm font-semibold text-slate-900">属性面板</h3>
        <div className="mt-4 space-y-2">
          {selectedElement ? (
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-700">{selectedElement.name}</p>
              <p className="mt-1 text-xs text-slate-500">类型: {selectedElement.type}</p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
              <p className="text-sm text-slate-500">选择元素以编辑属性</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DesignerPage() {
  const { workId } = useParams<{ workId?: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { currentWork, setCurrentWork, undo, redo, copy, paste, selectAll, clearSelection, deleteElement, group, ungroup, lock, unlock } = useElementStore();
  const { resetView } = useCanvasStore();
  const { canUndo, canRedo, clearHistory } = useHistoryStore();

  const createNewWorkFromTemplate = useCallback((templateId?: string): Work => {
    const template = templateId
      ? builtInTemplates.find(t => t.id === templateId)
      : builtInTemplates[0];

    if (!template) {
      throw new Error('Template not found');
    }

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
    return {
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
  }, []);

  const loadWork = useCallback(async () => {
    setLoading(true);
    try {
      if (workId) {
        const existingWork = await worksRepository.getWork(workId);
        if (existingWork) {
          setCurrentWork(existingWork);
          resetView();
          clearHistory();
        } else {
          const newWork = createNewWorkFromTemplate();
          setCurrentWork(newWork);
          navigate(`/designer/${newWork.id}`, { replace: true });
        }
      } else {
        const newWork = createNewWorkFromTemplate();
        setCurrentWork(newWork);
        navigate(`/designer/${newWork.id}`, { replace: true });
      }
    } catch (error) {
      console.error('Failed to load work:', error);
    } finally {
      setLoading(false);
    }
  }, [workId, setCurrentWork, resetView, clearHistory, createNewWorkFromTemplate, navigate]);

  const saveWork = useCallback(async () => {
    const work = useElementStore.getState().currentWork;
    if (!work) return;

    setSaving(true);
    try {
      await worksRepository.saveWork(work);
    } catch (error) {
      console.error('Failed to save work:', error);
    } finally {
      setSaving(false);
    }
  }, []);

  const scheduleAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      saveWork();
    }, AUTO_SAVE_DELAY);
  }, [saveWork]);

  const handleExport = useCallback(async () => {
    const work = useElementStore.getState().currentWork;
    if (!work || work.artboards.length === 0) return;

    const activeArtboard = work.artboards.find(a => a.id === work.activeArtboardId);
    if (!activeArtboard) return;

    try {
      const dataUrl = await exportEngine.exportPNG(activeArtboard, { scale: 2, filename: `${work.name}.png` });
      const link = document.createElement('a');
      link.download = `${work.name}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to export:', error);
    }
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const ctrlKey = isMac ? e.metaKey : e.ctrlKey;

    const shortcut = shortcuts.find(s => {
      const keys = s.keys.split('+');
      let match = true;
      for (const key of keys) {
        if (key === 'Ctrl') match = match && ctrlKey;
        else if (key === 'Shift') match = match && e.shiftKey;
        else match = match && e.key.toUpperCase() === key.toUpperCase();
      }
      return match && keys.length === (ctrlKey ? 1 : 0) + (e.shiftKey ? 1 : 0) + 1;
    });

    if (shortcut) {
      e.preventDefault();
      switch (shortcut.action) {
        case 'undo':
          undo();
          break;
        case 'redo':
          redo();
          break;
        case 'copy':
          copy(useElementStore.getState().selectedIds);
          break;
        case 'paste':
          paste(0, 0);
          break;
        case 'delete':
          useElementStore.getState().selectedIds.forEach(id => deleteElement(id));
          break;
        case 'group':
          group(useElementStore.getState().selectedIds);
          break;
        case 'ungroup': {
          const groupId = useElementStore.getState().selectedIds[0];
          if (groupId) ungroup(groupId);
          break;
        }
        case 'lock':
          useElementStore.getState().selectedIds.forEach(id => lock(id));
          break;
        case 'unlock':
          useElementStore.getState().selectedIds.forEach(id => unlock(id));
          break;
        case 'selectAll':
          selectAll();
          break;
        case 'save':
          saveWork();
          break;
        case 'export':
          handleExport();
          break;
      }
    }
  }, [undo, redo, copy, paste, deleteElement, group, ungroup, lock, unlock, selectAll, saveWork, handleExport]);

  useEffect(() => {
    loadWork();
  }, [loadWork]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (currentWork && !loading) {
      scheduleAutoSave();
    }
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [currentWork, loading, scheduleAutoSave]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-lg font-medium text-slate-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100">
      <Toolbar
        work={currentWork}
        onSave={saveWork}
        onExport={handleExport}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo()}
        canRedo={canRedo()}
      />
      <div className="flex flex-1 overflow-hidden">
        <LeftPanel />
        <Canvas work={currentWork} />
        <PropertyPanel />
      </div>
      {saving && (
        <div className="absolute bottom-4 right-4 rounded-lg bg-white px-4 py-2 shadow-lg">
          <span className="text-sm text-slate-600">保存中...</span>
        </div>
      )}
    </div>
  );
}
