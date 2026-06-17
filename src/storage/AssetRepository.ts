import type { Asset } from '@/types';
import { getDB } from './idb';

export class AssetRepository {
  async getAsset(id: string): Promise<Asset | undefined> {
    const db = await getDB();
    return db.get('assets', id);
  }

  async getAssetsByType(type: Asset['type']): Promise<Asset[]> {
    const db = await getDB();
    return db.getAllFromIndex('assets', 'type', type);
  }

  async saveAsset(asset: Asset): Promise<void> {
    const db = await getDB();
    const existing = await this.getAsset(asset.id);
    const assetToSave = {
      ...asset,
      createdAt: existing?.createdAt ?? Date.now()
    };
    await db.put('assets', assetToSave);
  }

  async deleteAsset(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('assets', id);
  }
}

export const assetRepository = new AssetRepository();
