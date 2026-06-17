import { useCallback, useEffect } from 'react';
import { shortcuts } from '@/constants';
import { useElementStore } from '@/stores';
import { worksRepository } from '@/storage';
import { exportEngine } from '@/engines';

interface UseKeyboardOptions {
  onSave?: () => void;
  onExport?: () => void;
}

export function useKeyboard(options: UseKeyboardOptions = {}) {
  const {
    undo,
    redo,
    copy,
    paste,
    selectedIds,
    deleteElement,
    group,
    ungroup,
    lock,
    unlock,
    selectAll,
    currentWork,
    elements,
    groupIdMap,
  } = useElementStore();

  const matchShortcut = useCallback((e: KeyboardEvent, shortcutKeys: string): boolean => {
    const keys = shortcutKeys.split('+');
    const hasCtrl = keys.includes('Ctrl');
    const hasShift = keys.includes('Shift');
    const hasAlt = keys.includes('Alt');
    const key = keys.filter(k => !['Ctrl', 'Shift', 'Alt'].includes(k))[0];

    const ctrlPressed = e.ctrlKey || e.metaKey;
    const shiftPressed = e.shiftKey;
    const altPressed = e.altKey;

    if (hasCtrl && !ctrlPressed) return false;
    if (hasShift && !shiftPressed) return false;
    if (hasAlt && !altPressed) return false;

    if (key) {
      const eventKey = e.key.toLowerCase();
      const shortcutKey = key.toLowerCase();
      if (eventKey !== shortcutKey && e.code !== `Key${key}` && e.code !== key) {
        return false;
      }
    }

    return true;
  }, []);

  const handleKeyDown = useCallback(async (e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return;
    }

    for (const shortcut of shortcuts) {
      if (matchShortcut(e, shortcut.keys)) {
        e.preventDefault();
        e.stopPropagation();

        switch (shortcut.action) {
          case 'undo':
            undo();
            break;

          case 'redo':
            redo();
            break;

          case 'copy':
            if (selectedIds.length > 0) {
              copy(selectedIds);
            }
            break;

          case 'paste': {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            paste(centerX, centerY);
            break;
          }

          case 'delete': {
            const idsToDelete: string[] = [];
            selectedIds.forEach(id => {
              const groupMembers = groupIdMap[id];
              if (groupMembers) {
                idsToDelete.push(...groupMembers);
              } else {
                idsToDelete.push(id);
              }
            });
            idsToDelete.forEach(id => deleteElement(id));
            break;
          }

          case 'group':
            if (selectedIds.length >= 2) {
              group(selectedIds);
            }
            break;

          case 'ungroup': {
            const groupsToUngroup = selectedIds.filter(id => groupIdMap[id]);
            groupsToUngroup.forEach(groupId => ungroup(groupId));
            break;
          }

          case 'lock': {
            const idsToLock = selectedIds.filter(id => {
              const element = elements.find(e => e.id === id);
              return element && !element.locked;
            });
            idsToLock.forEach(id => lock(id));
            break;
          }

          case 'unlock': {
            const lockedElements = elements.filter(e => e.locked);
            lockedElements.forEach(el => unlock(el.id));
            break;
          }

          case 'selectAll':
            selectAll();
            break;

          case 'save':
            if (currentWork) {
              await worksRepository.saveWork(currentWork);
              options.onSave?.();
            }
            break;

          case 'export':
            if (currentWork) {
              const activeArtboard = currentWork.artboards.find(
                a => a.id === currentWork.activeArtboardId
              );
              if (activeArtboard) {
                await exportEngine.exportPNG(activeArtboard, {
                  filename: `${currentWork.name}.png`,
                });
                options.onExport?.();
              }
            }
            break;
        }

        break;
      }
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      useElementStore.getState().clearSelection();
    }
  }, [matchShortcut, undo, redo, copy, paste, selectedIds, deleteElement, group, ungroup, lock, unlock, selectAll, currentWork, elements, groupIdMap, options]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return null;
}
