/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
// Mock simple para simular un repositorio
export class MockRepository<T> {
  private entities: T[] = [];

  find(options?: any): Promise<T[]> {
    if (options?.order && options?.take) {
      // Simular ordenamiento descendente por ID
      const sorted = [...this.entities].sort((a, b) => {
        const aId = (a as any).id || 0;
        const bId = (b as any).id || 0;
        return bId - aId; // DESC
      });
      return Promise.resolve(sorted.slice(0, options.take));
    }
    return Promise.resolve([...this.entities]);
  }

  findOne(options: any): Promise<T | null> {
    // Simular búsqueda por ID en options.where
    if (options?.where) {
      const found = this.entities.find((entity) => {
        const keys = Object.keys(options.where);
        return keys.every((key) => (entity as any)[key] === options.where[key]);
      });
      return Promise.resolve(found || null);
    }
    return Promise.resolve(this.entities[0] || null);
  }

  findOneBy(criteria: any): Promise<T | null> {
    // Simular búsqueda por criterios específicos
    const found = this.entities.find((entity) => {
      const keys = Object.keys(criteria);
      return keys.every((key) => (entity as any)[key] === criteria[key]);
    });
    return Promise.resolve(found || null);
  }

  save(entity: T): Promise<T> {
    this.entities.push(entity);
    return Promise.resolve(entity);
  }

  update(id: any, entity: Partial<T>): Promise<any> {
    return Promise.resolve({ affected: 1 });
  }

  delete(id: any): Promise<any> {
    return Promise.resolve({ affected: 1 });
  }

  create(entityLike: Partial<T>): T {
    return entityLike as T;
  }

  remove(entity: T): Promise<T> {
    return Promise.resolve(entity);
  }

  merge(entity: T, updates: Partial<T>): T {
    return { ...entity, ...updates } as T;
  }

  count(options?: any): Promise<number> {
    if (options?.where) {
      const filtered = this.entities.filter((entity) => {
        const keys = Object.keys(options.where);
        return keys.every((key) => (entity as any)[key] === options.where[key]);
      });
      return Promise.resolve(filtered.length);
    }
    return Promise.resolve(this.entities.length);
  }

  manager: any = {
    transaction: jest.fn(),
  };

  // Métodos auxiliares para testing
  setMockData(data: T[]): void {
    this.entities = [...data];
  }

  getMockData(): T[] {
    return [...this.entities];
  }

  clear(): void {
    this.entities = [];
  }
}
