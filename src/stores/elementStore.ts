import { create } from 'zustand';
import type { AnyElement, Work, Artboard } from '@/types';
import { generateId, getNextZIndex, deepClone } from '@/utils';
import { useHistoryStore } from './historyStore';

interface ElementState {
  elements: AnyElement[];
  selectedIds: string[];
  clipboard: AnyElement[];
  groupIdMap: Record<string, string[]>;
  currentWork: Work | null;
}

interface ElementActions {
  setElements: (elements: AnyElement[]) => void;
  setCurrentWork: (work: Work | null) => void;
  addElement: (element: Omit<AnyElement, 'id' | 'zIndex' | 'createdAt' | 'updatedAt'>) => AnyElement;
  updateElement: (id: string, updates: Partial<AnyElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => AnyElement | null;
  selectElement: (id: string, multi?: boolean) => void;
  selectAll: () => void;
  clearSelection: () => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  group: (ids: string[]) => string | null;
  ungroup: (groupId: string) => void;
  lock: (id: string) => void;
  unlock: (id: string) => void;
  copy: (ids: string[]) => void;
  paste: (x: number, y: number) => AnyElement[];
  captureToHistory: () => void;
  undo: () => void;
  redo: () => void;
  groupElements: (ids: string[]) => string | null;
  ungroupElements: (id: string) => void;
  copyElement: (ids: string[]) => void;
  pasteElement: () => AnyElement[];
  toggleLock: (id: string) => void;
}

const getElementsFromWork = (work: Work | null): AnyElement[] => {
  if (!work) return [];
  const activeArtboard = work.artboards.find(a => a.id === work.activeArtboardId);
  return activeArtboard?.elements || [];
};

const updateWorkElements = (work: Work, elements: AnyElement[]): Work => {
  return {
    ...work,
    artboards: work.artboards.map(artboard =>
      artboard.id === work.activeArtboardId
        ? { ...artboard, elements }
        : artboard
    ),
    updatedAt: Date.now()
  };
};

export const useElementStore = create<ElementState & ElementActions>((set, get) => ({
  elements: [],
  selectedIds: [],
  clipboard: [],
  groupIdMap: {},
  currentWork: null,

  setElements: (elements: AnyElement[]) => {
    set({ elements });
  },

  setCurrentWork: (work: Work | null) => {
    set({
      currentWork: work,
      elements: getElementsFromWork(work)
    });
  },

  captureToHistory: () => {
    const { currentWork } = get();
    if (currentWork) {
      useHistoryStore.getState().captureHistory(currentWork);
    }
  },

  addElement: (elementData) => {
    const { elements, currentWork, captureToHistory } = get();
    
    captureToHistory();

    const maxZIndex = elements.length > 0 
      ? Math.max(...elements.map(e => e.zIndex)) 
      : 0;

    const newElement: AnyElement = {
      ...elementData,
      id: generateId(),
      zIndex: getNextZIndex(maxZIndex),
      createdAt: Date.now(),
      updatedAt: Date.now()
    } as AnyElement;

    const newElements = [...elements, newElement];
    
    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({ currentWork: updatedWork, elements: newElements });
    } else {
      set({ elements: newElements });
    }

    return newElement;
  },

  updateElement: (id, updates) => {
    const { elements, currentWork, captureToHistory } = get();
    const element = elements.find(e => e.id === id);
    if (!element) return;

    captureToHistory();

    const newElements = elements.map(e =>
      e.id === id
        ? { ...e, ...updates, updatedAt: Date.now() }
        : e
    ) as AnyElement[];

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({ currentWork: updatedWork, elements: newElements });
    } else {
      set({ elements: newElements });
    }
  },

  deleteElement: (id) => {
    const { elements, selectedIds, groupIdMap, currentWork, captureToHistory } = get();
    const element = elements.find(e => e.id === id);
    if (!element) return;

    captureToHistory();

    let newElements = elements.filter(e => e.id !== id);
    let newSelectedIds = selectedIds.filter(sid => sid !== id);
    const newGroupIdMap = { ...groupIdMap };

    if (element.groupId) {
      const groupMembers = newGroupIdMap[element.groupId];
      if (groupMembers) {
        newGroupIdMap[element.groupId] = groupMembers.filter(mid => mid !== id);
        if (newGroupIdMap[element.groupId].length === 0) {
          delete newGroupIdMap[element.groupId];
        }
      }
    }

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({
        currentWork: updatedWork,
        elements: newElements,
        selectedIds: newSelectedIds,
        groupIdMap: newGroupIdMap
      });
    } else {
      set({
        elements: newElements,
        selectedIds: newSelectedIds,
        groupIdMap: newGroupIdMap
      });
    }
  },

  duplicateElement: (id) => {
    const { elements, currentWork, captureToHistory } = get();
    const element = elements.find(e => e.id === id);
    if (!element) return null;

    captureToHistory();

    const maxZIndex = elements.length > 0 
      ? Math.max(...elements.map(e => e.zIndex)) 
      : 0;

    const duplicated: AnyElement = {
      ...deepClone(element),
      id: generateId(),
      x: element.x + 20,
      y: element.y + 20,
      zIndex: getNextZIndex(maxZIndex),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      groupId: undefined
    };

    const newElements = [...elements, duplicated];

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({ currentWork: updatedWork, elements: newElements });
    } else {
      set({ elements: newElements });
    }

    return duplicated;
  },

  selectElement: (id, multi = false) => {
    const { selectedIds, elements } = get();
    const element = elements.find(e => e.id === id);
    if (!element || element.locked) return;

    if (multi) {
      if (selectedIds.includes(id)) {
        set({ selectedIds: selectedIds.filter(sid => sid !== id) });
      } else {
        set({ selectedIds: [...selectedIds, id] });
      }
    } else {
      set({ selectedIds: [id] });
    }
  },

  selectAll: () => {
    const { elements } = get();
    const selectableIds = elements.filter(e => !e.locked).map(e => e.id);
    set({ selectedIds: selectableIds });
  },

  clearSelection: () => {
    set({ selectedIds: [] });
  },

  bringForward: (id) => {
    const { elements, currentWork, captureToHistory } = get();
    const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
    const index = sorted.findIndex(e => e.id === id);
    
    if (index === -1 || index >= sorted.length - 1) return;

    captureToHistory();

    const next = sorted[index + 1];
    const tempZIndex = sorted[index].zIndex;
    
    const newElements = elements.map(e => {
      if (e.id === id) return { ...e, zIndex: next.zIndex, updatedAt: Date.now() };
      if (e.id === next.id) return { ...e, zIndex: tempZIndex, updatedAt: Date.now() };
      return e;
    });

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({ currentWork: updatedWork, elements: newElements });
    } else {
      set({ elements: newElements });
    }
  },

  sendBackward: (id) => {
    const { elements, currentWork, captureToHistory } = get();
    const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
    const index = sorted.findIndex(e => e.id === id);
    
    if (index <= 0) return;

    captureToHistory();

    const prev = sorted[index - 1];
    const tempZIndex = sorted[index].zIndex;
    
    const newElements = elements.map(e => {
      if (e.id === id) return { ...e, zIndex: prev.zIndex, updatedAt: Date.now() };
      if (e.id === prev.id) return { ...e, zIndex: tempZIndex, updatedAt: Date.now() };
      return e;
    });

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({ currentWork: updatedWork, elements: newElements });
    } else {
      set({ elements: newElements });
    }
  },

  bringToFront: (id) => {
    const { elements, currentWork, captureToHistory } = get();
    const maxZIndex = Math.max(...elements.map(e => e.zIndex));
    const element = elements.find(e => e.id === id);
    
    if (!element || element.zIndex === maxZIndex) return;

    captureToHistory();

    const newElements = elements.map(e =>
      e.id === id
        ? { ...e, zIndex: getNextZIndex(maxZIndex), updatedAt: Date.now() }
        : e
    );

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({ currentWork: updatedWork, elements: newElements });
    } else {
      set({ elements: newElements });
    }
  },

  sendToBack: (id) => {
    const { elements, currentWork, captureToHistory } = get();
    const minZIndex = Math.min(...elements.map(e => e.zIndex));
    const element = elements.find(e => e.id === id);
    
    if (!element || element.zIndex === minZIndex) return;

    captureToHistory();

    const newElements = elements.map(e =>
      e.id === id
        ? { ...e, zIndex: minZIndex - 1, updatedAt: Date.now() }
        : e
    );

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({ currentWork: updatedWork, elements: newElements });
    } else {
      set({ elements: newElements });
    }
  },

  group: (ids) => {
    if (ids.length < 2) return null;

    const { elements, groupIdMap, currentWork, captureToHistory } = get();
    const validElements = elements.filter(e => ids.includes(e.id) && !e.locked);
    
    if (validElements.length < 2) return null;

    captureToHistory();

    const groupId = generateId();
    const newGroupIdMap = { ...groupIdMap, [groupId]: validElements.map(e => e.id) };

    const newElements = elements.map(e =>
      validElements.some(ve => ve.id === e.id)
        ? { ...e, groupId, updatedAt: Date.now() }
        : e
    );

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({
        currentWork: updatedWork,
        elements: newElements,
        groupIdMap: newGroupIdMap,
        selectedIds: [groupId]
      });
    } else {
      set({
        elements: newElements,
        groupIdMap: newGroupIdMap,
        selectedIds: [groupId]
      });
    }

    return groupId;
  },

  ungroup: (groupId) => {
    const { elements, groupIdMap, currentWork, captureToHistory } = get();
    const groupMembers = groupIdMap[groupId];
    
    if (!groupMembers) return;

    captureToHistory();

    const newGroupIdMap = { ...groupIdMap };
    delete newGroupIdMap[groupId];

    const newElements = elements.map(e =>
      groupMembers.includes(e.id)
        ? { ...e, groupId: undefined, updatedAt: Date.now() }
        : e
    );

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({
        currentWork: updatedWork,
        elements: newElements,
        groupIdMap: newGroupIdMap,
        selectedIds: groupMembers
      });
    } else {
      set({
        elements: newElements,
        groupIdMap: newGroupIdMap,
        selectedIds: groupMembers
      });
    }
  },

  lock: (id) => {
    const { updateElement, selectedIds } = get();
    updateElement(id, { locked: true });
    set({ selectedIds: selectedIds.filter(sid => sid !== id) });
  },

  unlock: (id) => {
    const { updateElement } = get();
    updateElement(id, { locked: false });
  },

  copy: (ids) => {
    const { elements, groupIdMap } = get();
    
    const elementsToCopy: AnyElement[] = [];
    
    ids.forEach(id => {
      const groupMembers = groupIdMap[id];
      if (groupMembers) {
        groupMembers.forEach(memberId => {
          const element = elements.find(e => e.id === memberId);
          if (element) elementsToCopy.push(deepClone(element));
        });
      } else {
        const element = elements.find(e => e.id === id);
        if (element) elementsToCopy.push(deepClone(element));
      }
    });

    set({ clipboard: elementsToCopy });
  },

  paste: (x, y) => {
    const { clipboard, elements, currentWork, captureToHistory } = get();
    if (clipboard.length === 0) return [];

    captureToHistory();

    const minX = Math.min(...clipboard.map(e => e.x));
    const minY = Math.min(...clipboard.map(e => e.y));
    const offsetX = x - minX;
    const offsetY = y - minY;

    const maxZIndex = elements.length > 0 
      ? Math.max(...elements.map(e => e.zIndex)) 
      : 0;

    const pastedElements: AnyElement[] = clipboard.map((element, index) => ({
      ...deepClone(element),
      id: generateId(),
      x: element.x + offsetX,
      y: element.y + offsetY,
      zIndex: getNextZIndex(maxZIndex + index),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      groupId: undefined
    }));

    const newElements = [...elements, ...pastedElements];

    if (currentWork) {
      const updatedWork = updateWorkElements(currentWork, newElements);
      set({
        currentWork: updatedWork,
        elements: newElements,
        selectedIds: pastedElements.map(e => e.id)
      });
    } else {
      set({
        elements: newElements,
        selectedIds: pastedElements.map(e => e.id)
      });
    }

    return pastedElements;
  },

  undo: () => {
    const previousWork = useHistoryStore.getState().undo();
    if (previousWork) {
      set({
        currentWork: previousWork,
        elements: getElementsFromWork(previousWork),
        selectedIds: previousWork.selectedElementIds || []
      });
    }
  },

  redo: () => {
    const nextWork = useHistoryStore.getState().redo();
    if (nextWork) {
      set({
        currentWork: nextWork,
        elements: getElementsFromWork(nextWork),
        selectedIds: nextWork.selectedElementIds || []
      });
    }
  },

  groupElements: (ids) => {
    return get().group(ids);
  },

  ungroupElements: (id) => {
    get().ungroup(id);
  },

  copyElement: (ids) => {
    get().copy(ids);
  },

  pasteElement: () => {
    const { paste, elements } = get();
    const lastElement = elements[elements.length - 1];
    const x = lastElement ? lastElement.x + 20 : 100;
    const y = lastElement ? lastElement.y + 20 : 100;
    return paste(x, y);
  },

  toggleLock: (id) => {
    const { elements, lock, unlock } = get();
    const element = elements.find(e => e.id === id);
    if (element) {
      if (element.locked) {
        unlock(id);
      } else {
        lock(id);
      }
    }
  }
}));
