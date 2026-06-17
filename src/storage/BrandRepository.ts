import type { Brand } from '@/types';
import { getDB } from './idb';

export class BrandRepository {
  async getBrand(id: string): Promise<Brand | undefined> {
    const db = await getDB();
    return db.get('brands', id);
  }

  async getAllBrands(): Promise<Brand[]> {
    const db = await getDB();
    const brands = await db.getAll('brands');
    return brands.sort((a, b) => b.createdAt - a.createdAt);
  }

  async saveBrand(brand: Brand): Promise<void> {
    const db = await getDB();
    const existing = await this.getBrand(brand.id);
    const now = Date.now();
    const brandToSave = {
      ...brand,
      updatedAt: now,
      createdAt: existing?.createdAt ?? now
    };
    await db.put('brands', brandToSave);
  }

  async deleteBrand(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('brands', id);
  }
}

export const brandRepository = new BrandRepository();
