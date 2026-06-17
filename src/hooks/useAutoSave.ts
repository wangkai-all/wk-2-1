import { useCallback, useEffect, useRef, useState } from 'react';
import type { Work } from '@/types';
import { worksRepository } from '@/storage';
import { deepClone } from '@/utils';

const DEFAULT_INTERVAL = 30000;

export function useAutoSave(work: Work | null, interval: number = DEFAULT_INTERVAL) {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<number | null>(null);
  const lastSavedWork = useRef<Work | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef(true);

  const hasWorkChanged = useCallback((currentWork: Work | null): boolean => {
    if (!currentWork || !lastSavedWork.current) {
      return currentWork !== null;
    }

    if (currentWork.updatedAt !== lastSavedWork.current.updatedAt) {
      return true;
    }

    if (currentWork.artboards.length !== lastSavedWork.current.artboards.length) {
      return true;
    }

    for (let i = 0; i < currentWork.artboards.length; i++) {
      const currentArtboard = currentWork.artboards[i];
      const savedArtboard = lastSavedWork.current.artboards[i];
      if (currentArtboard.elements.length !== savedArtboard.elements.length) {
        return true;
      }
    }

    return false;
  }, []);

  const save = useCallback(async (workToSave: Work): Promise<void> => {
    if (!isMounted.current) return;

    setIsSaving(true);

    try {
      await worksRepository.saveWork(workToSave);
      lastSavedWork.current = deepClone(workToSave);
      setLastSavedTime(Date.now());
    } catch (error) {
      console.error('Auto save failed:', error);
    } finally {
      if (isMounted.current) {
        setIsSaving(false);
      }
    }
  }, []);

  const forceSave = useCallback(async (): Promise<void> => {
    if (!work) return;
    await save(work);
  }, [work, save]);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!work) return;

    const checkAndSave = async () => {
      if (hasWorkChanged(work)) {
        await save(work);
      }
    };

    saveTimer.current = setTimeout(checkAndSave, interval);

    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
    };
  }, [work, interval, hasWorkChanged, save]);

  return {
    isSaving,
    lastSavedTime,
    forceSave,
  };
}
