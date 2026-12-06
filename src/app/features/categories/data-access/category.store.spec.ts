import { TestBed } from '@angular/core/testing';

import { MemoryStorage, flush } from '../../../../testing/memory-storage';
import { StorageService } from '../../../core/storage/storage.service';

import { CategoryStore } from './category.store';

describe('CategoryStore', () => {
  let storage: MemoryStorage;
  let store: CategoryStore;

  beforeEach(async () => {
    storage = new MemoryStorage();
    storage.data.set('nequiando.categories', ['Café']);
    TestBed.configureTestingModule({ providers: [{ provide: StorageService, useValue: storage }] });
    store = TestBed.inject(CategoryStore);
    await store.load();
  });

  describe('load', () => {
    it('queda listo con las categorías guardadas', () => {
      expect(store.status()).toBe('ready');
      expect(store.categories()).toEqual(['Café']);
    });

    it('es idempotente', async () => {
      store.ensure('Casa');

      await store.load();

      expect(store.categories()).toEqual(['Café', 'Casa']);
    });
  });

  describe('ensure (caso 4: creación de una categoría)', () => {
    it('crea la categoría con el texto recortado y la persiste', async () => {
      const name = store.ensure('  Casa ');
      await flush();

      expect(name).toBe('Casa');
      expect(storage.data.get('nequiando.categories')).toEqual(['Café', 'Casa']);
    });

    it('reutiliza «Café» cuando se escribe «cafe»', () => {
      const name = store.ensure('cafe');

      expect(name).toBe('Café');
      expect(store.categories()).toEqual(['Café']);
    });

    it('devuelve null con un texto vacío', () => {
      expect(store.ensure('   ')).toBeNull();
    });
  });

  it('ordena las categorías alfabéticamente', () => {
    store.ensure('Banco');

    expect(store.categories()).toEqual(['Banco', 'Café']);
  });

  describe('markUsed (HU5)', () => {
    it('guarda la última categoría usada', async () => {
      store.markUsed('Café');
      await flush();

      expect(store.lastUsed()).toBe('Café');
      expect(storage.data.get('nequiando.lastCategory')).toBe('Café');
    });

    it('la limpia cuando se guarda sin categoría', () => {
      store.markUsed('Café');

      store.markUsed(null);

      expect(store.lastUsed()).toBeNull();
    });
  });

  describe('renameError', () => {
    beforeEach(() => store.ensure('Casa'));

    it('rechaza un nombre vacío', () => {
      expect(store.renameError('Casa', '   ')).toBe('empty');
    });

    it('rechaza un nombre que ya existe sin distinguir tildes', () => {
      expect(store.renameError('Casa', 'cafe')).toBe('duplicate');
    });

    it('permite cambiar solo mayúsculas o tildes de la misma categoría', () => {
      expect(store.renameError('Casa', 'CASA')).toBeNull();
    });
  });

  describe('rename', () => {
    it('reemplaza el nombre, actualiza la última usada y persiste', async () => {
      store.markUsed('Café');

      store.rename('Café', 'Tinto');
      await flush();

      expect(store.categories()).toEqual(['Tinto']);
      expect(store.lastUsed()).toBe('Tinto');
      expect(storage.data.get('nequiando.categories')).toEqual(['Tinto']);
      expect(storage.data.get('nequiando.lastCategory')).toBe('Tinto');
    });
  });

  describe('remove', () => {
    it('quita la categoría y limpia la última usada si coincide', async () => {
      store.markUsed('Café');

      store.remove('Café');
      await flush();

      expect(store.categories()).toEqual([]);
      expect(store.lastUsed()).toBeNull();
      expect(storage.data.get('nequiando.lastCategory')).toBeNull();
    });
  });
});
