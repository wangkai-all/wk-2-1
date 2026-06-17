import { create } from 'zustand';
import type { Brand, AnyElement, TextElement, Fill, SolidFill } from '@/types';
import { generateId } from '@/utils';
import { brandRepository } from '@/storage';
import { useElementStore } from './elementStore';

interface BrandState {
  brands: Brand[];
  activeBrandId: string | null;
  loading: boolean;
}

interface BrandActions {
  loadBrands: () => Promise<void>;
  saveBrand: (brand: Omit<Brand, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Brand>;
  deleteBrand: (id: string) => Promise<void>;
  setActiveBrand: (id: string | null) => void;
  applyBrandToElement: (elementId: string) => void;
}

const createSolidFill = (color: string): SolidFill => ({
  type: 'solid',
  color
});

export const useBrandStore = create<BrandState & BrandActions>((set, get) => ({
  brands: [],
  activeBrandId: null,
  loading: false,

  loadBrands: async () => {
    set({ loading: true });
    try {
      const brands = await brandRepository.getAllBrands();
      set({ brands, loading: false });
    } catch (error) {
      console.error('Failed to load brands:', error);
      set({ loading: false });
    }
  },

  saveBrand: async (brandData) => {
    const now = Date.now();
    const brand: Brand = {
      ...brandData,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    };

    await brandRepository.saveBrand(brand);
    
    set((state) => ({
      brands: [...state.brands, brand]
    }));

    return brand;
  },

  deleteBrand: async (id) => {
    await brandRepository.deleteBrand(id);
    
    set((state) => ({
      brands: state.brands.filter(b => b.id !== id),
      activeBrandId: state.activeBrandId === id ? null : state.activeBrandId
    }));
  },

  setActiveBrand: (id) => {
    set({ activeBrandId: id });
  },

  applyBrandToElement: (elementId) => {
    const { activeBrandId, brands } = get();
    if (!activeBrandId) return;

    const brand = brands.find(b => b.id === activeBrandId);
    if (!brand) return;

    const element = useElementStore.getState().elements.find(e => e.id === elementId);
    if (!element) return;

    const updates: Partial<AnyElement> = {};

    if (element.type === 'text') {
      const textUpdates: Partial<TextElement> = {};
      
      if (brand.fonts.length > 0) {
        textUpdates.fontFamily = brand.fonts[0];
      }
      
      if (brand.primaryColor) {
        textUpdates.fill = createSolidFill(brand.primaryColor);
      }
      
      Object.assign(updates, textUpdates);
    } else if ('fill' in element) {
      if (brand.primaryColor) {
        (updates as { fill: Fill }).fill = createSolidFill(brand.primaryColor);
      }
    }

    if (Object.keys(updates).length > 0) {
      useElementStore.getState().updateElement(elementId, updates);
    }
  }
}));
