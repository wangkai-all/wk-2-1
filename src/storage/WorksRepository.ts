import type { Work } from '@/types';
import { getDB } from './idb';

export class WorksRepository {
  async getWork(id: string): Promise<Work | undefined> {
    const db = await getDB();
    return db.get('works', id);
  }

  async getAllWorks(): Promise<Work[]> {
    const db = await getDB();
    const works = await db.getAll('works');
    return works.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async saveWork(work: Work): Promise<void> {
    const db = await getDB();
    const existing = await this.getWork(work.id);
    const now = Date.now();
    const workToSave = {
      ...work,
      updatedAt: now,
      createdAt: existing?.createdAt ?? now
    };
    await db.put('works', workToSave);
  }

  async deleteWork(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('works', id);
  }

  async updateThumbnail(id: string, thumbnail: string): Promise<void> {
    const db = await getDB();
    const work = await this.getWork(id);
    if (work) {
      work.thumbnail = thumbnail;
      work.updatedAt = Date.now();
      await db.put('works', work);
    }
  }
}

export const worksRepository = new WorksRepository();
