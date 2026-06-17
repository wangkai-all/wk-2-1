import type { Template } from '@/types';
import { getDB } from './idb';

export class TemplateRepository {
  async getTemplate(id: string): Promise<Template | undefined> {
    const db = await getDB();
    return db.get('templates', id);
  }

  async getTemplatesByCategory(category: string): Promise<Template[]> {
    const db = await getDB();
    return db.getAllFromIndex('templates', 'category', category);
  }

  async getAllTemplates(): Promise<Template[]> {
    const db = await getDB();
    return db.getAll('templates');
  }

  async saveTemplate(template: Template): Promise<void> {
    const db = await getDB();
    const existing = await this.getTemplate(template.id);
    const templateToSave = {
      ...template,
      createdAt: existing?.createdAt ?? Date.now()
    };
    await db.put('templates', templateToSave);
  }

  async deleteTemplate(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('templates', id);
  }

  async initBuiltInTemplates(templates: Template[]): Promise<void> {
    const db = await getDB();
    const tx = db.transaction('templates', 'readwrite');
    const store = tx.store;

    for (const template of templates) {
      const existing = await store.get(template.id);
      if (!existing) {
        await store.put(template);
      }
    }

    await tx.done;
  }
}

export const templateRepository = new TemplateRepository();
