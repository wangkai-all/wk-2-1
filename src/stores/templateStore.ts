import { create } from 'zustand';
import type { Template, Work, Artboard, AnyElement, TextElement, ImageElement } from '@/types';
import { generateId, deepClone } from '@/utils';
import { templateRepository } from '@/storage';
import { builtInTemplates } from '@/data/templates';

interface TemplateState {
  templates: Template[];
  loading: boolean;
}

interface TemplateActions {
  loadTemplates: () => Promise<void>;
  applyTemplate: (templateId: string, work: Work) => Work;
  createTemplateFromWork: (work: Work, name: string, category: string) => Template;
  replacePlaceholders: (templateArtboard: Omit<Artboard, 'id'>, existingElements: AnyElement[]) => AnyElement[];
}

const isPlaceholderElement = (element: AnyElement): boolean => {
  return 'isPlaceholder' in element && element.isPlaceholder === true;
};

const createArtboardFromTemplate = (templateArtboard: Omit<Artboard, 'id'>): Artboard => ({
  ...templateArtboard,
  id: generateId(),
  elements: templateArtboard.elements.map(el => ({
    ...deepClone(el),
    id: generateId(),
    createdAt: Date.now(),
    updatedAt: Date.now()
  }))
});

export const useTemplateStore = create<TemplateState & TemplateActions>((set, get) => ({
  templates: [],
  loading: false,

  loadTemplates: async () => {
    set({ loading: true });
    try {
      await templateRepository.initBuiltInTemplates(builtInTemplates);
      const savedTemplates = await templateRepository.getAllTemplates();
      set({ templates: savedTemplates, loading: false });
    } catch (error) {
      console.error('Failed to load templates:', error);
      set({ templates: builtInTemplates, loading: false });
    }
  },

  replacePlaceholders: (templateArtboard, existingElements) => {
    const templateElements = templateArtboard.elements.map(el => deepClone(el));
    
    const existingPlaceholders = existingElements.filter(isPlaceholderElement);
    const templatePlaceholders = templateElements.filter(isPlaceholderElement);

    const mergedElements: AnyElement[] = templateElements.map(templateEl => {
      if (!isPlaceholderElement(templateEl)) {
        return {
          ...templateEl,
          id: generateId(),
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
      }

      const matchingExisting = existingPlaceholders.find(existing => {
        const existingType = (existing as TextElement).placeholderType;
        const templateType = (templateEl as TextElement).placeholderType;
        return existingType && templateType && existingType === templateType;
      });

      if (matchingExisting) {
        const merged: AnyElement = {
          ...templateEl,
          id: generateId(),
          createdAt: Date.now(),
          updatedAt: Date.now()
        };

        if (matchingExisting.type === 'text' && templateEl.type === 'text') {
          const existingText = matchingExisting as TextElement;
          const templateText = templateEl as TextElement;
          return {
            ...merged,
            type: 'text',
            content: existingText.content,
            fontFamily: templateText.fontFamily,
            fontSize: templateText.fontSize,
            fontWeight: templateText.fontWeight,
            fill: templateText.fill,
            textAlign: templateText.textAlign,
            x: templateText.x,
            y: templateText.y,
            width: templateText.width,
            height: templateText.height,
            isPlaceholder: existingText.isPlaceholder,
            placeholderType: existingText.placeholderType
          } as TextElement;
        }

        if (matchingExisting.type === 'image' && templateEl.type === 'image') {
          const existingImage = matchingExisting as ImageElement;
          const templateImage = templateEl as ImageElement;
          return {
            ...merged,
            type: 'image',
            src: existingImage.src,
            assetId: existingImage.assetId,
            x: templateImage.x,
            y: templateImage.y,
            width: templateImage.width,
            height: templateImage.height,
            isPlaceholder: existingImage.isPlaceholder,
            placeholderRatio: templateImage.placeholderRatio
          } as ImageElement;
        }

        return merged;
      }

      return {
        ...templateEl,
        id: generateId(),
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
    });

    const nonPlaceholderExisting = existingElements.filter(el => !isPlaceholderElement(el));
    const maxZIndex = mergedElements.length > 0
      ? Math.max(...mergedElements.map(el => el.zIndex))
      : 0;

    nonPlaceholderExisting.forEach((el, index) => {
      mergedElements.push({
        ...deepClone(el),
        id: generateId(),
        zIndex: maxZIndex + 1 + index,
        updatedAt: Date.now()
      });
    });

    return mergedElements;
  },

  applyTemplate: (templateId, work) => {
    const { templates, replacePlaceholders } = get();
    const template = templates.find(t => t.id === templateId);
    if (!template) return work;

    const newArtboard = createArtboardFromTemplate(template.artboard);
    const activeArtboard = work.artboards.find(a => a.id === work.activeArtboardId);
    
    if (activeArtboard) {
      newArtboard.elements = replacePlaceholders(template.artboard, activeArtboard.elements);
    }

    const newWork: Work = {
      ...work,
      name: work.name || template.name,
      artboards: [newArtboard],
      activeArtboardId: newArtboard.id,
      zoom: 1,
      panX: 0,
      panY: 0,
      selectedElementIds: [],
      updatedAt: Date.now()
    };

    return newWork;
  },

  createTemplateFromWork: (work, name, category) => {
    const activeArtboard = work.artboards.find(a => a.id === work.activeArtboardId);
    if (!activeArtboard) {
      throw new Error('No active artboard found');
    }

    const templateArtboard: Omit<Artboard, 'id'> = {
      name: activeArtboard.name,
      width: activeArtboard.width,
      height: activeArtboard.height,
      backgroundColor: activeArtboard.backgroundColor,
      backgroundElement: activeArtboard.backgroundElement
        ? deepClone(activeArtboard.backgroundElement)
        : undefined,
      x: 0,
      y: 0,
      zIndex: 0,
      elements: activeArtboard.elements.map(el => ({
        ...deepClone(el),
        id: generateId(),
        createdAt: Date.now(),
        updatedAt: Date.now()
      }))
    };

    const template: Template = {
      id: generateId(),
      name,
      category,
      width: activeArtboard.width,
      height: activeArtboard.height,
      thumbnail: work.thumbnail || '',
      tags: [category],
      artboard: templateArtboard,
      isBuiltIn: false,
      createdAt: Date.now()
    };

    templateRepository.saveTemplate(template);

    set((state) => ({
      templates: [...state.templates, template]
    }));

    return template;
  }
}));
