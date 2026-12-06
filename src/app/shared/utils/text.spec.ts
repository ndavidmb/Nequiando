import { normalize } from './text';

describe('normalize', () => {
  it('ignora mayúsculas y tildes', () => {
    expect(normalize('Café')).toBe(normalize('cafe'));
  });

  it('recorta los espacios de los extremos', () => {
    expect(normalize('  Casa ')).toBe('casa');
  });

  it('conserva la ñ como letra distinta de la n', () => {
    expect(normalize('Año')).not.toBe(normalize('Ano'));
  });
});
