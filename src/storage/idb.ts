import { openDB, IDBPDatabase } from 'idb';

export const DB_SCHEMA = {
  name: 'PosterDesignerDB',
  version: 1,
  stores: [
    {
      name: 'works',
      keyPath: 'id',
      indexes: [
        { name: 'createdAt', keyPath: 'createdAt', unique: false },
        { name: 'updatedAt', keyPath: 'updatedAt', unique: false },
        { name: 'name', keyPath: 'name', unique: false }
      ]
    },
    {
      name: 'assets',
      keyPath: 'id',
      indexes: [
        { name: 'type', keyPath: 'type', unique: false },
        { name: 'category', keyPath: 'category', unique: false },
        { name: 'createdAt', keyPath: 'createdAt', unique: false }
      ]
    },
    {
      name: 'templates',
      keyPath: 'id',
      indexes: [
        { name: 'category', keyPath: 'category', unique: false },
        { name: 'subcategory', keyPath: 'subcategory', unique: false },
        { name: 'isBuiltIn', keyPath: 'isBuiltIn', unique: false },
        { name: 'createdAt', keyPath: 'createdAt', unique: false }
      ]
    },
    {
      name: 'brands',
      keyPath: 'id',
      indexes: [
        { name: 'name', keyPath: 'name', unique: false },
        { name: 'createdAt', keyPath: 'createdAt', unique: false }
      ]
    },
    {
      name: 'history',
      keyPath: 'workId',
      indexes: [
        { name: 'workId', keyPath: 'workId', unique: true }
      ]
    }
  ]
};

let dbInstance: IDBPDatabase | null = null;

export async function initDB(): Promise<IDBPDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB(DB_SCHEMA.name, DB_SCHEMA.version, {
    upgrade(db) {
      for (const storeSchema of DB_SCHEMA.stores) {
        if (!db.objectStoreNames.contains(storeSchema.name)) {
          const store = db.createObjectStore(storeSchema.name, {
            keyPath: storeSchema.keyPath
          });

          for (const index of storeSchema.indexes) {
            store.createIndex(index.name, index.keyPath, {
              unique: index.unique
            });
          }
        }
      }
    }
  });

  return dbInstance;
}

export async function getDB(): Promise<IDBPDatabase> {
  if (!dbInstance) {
    return initDB();
  }
  return dbInstance;
}
