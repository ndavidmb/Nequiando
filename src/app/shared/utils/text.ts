/**
 * Clave de comparación: sin mayúsculas, sin tildes y sin espacios en los extremos.
 * "Café" y "cafe" son iguales; la ñ se conserva porque es otra letra.
 */
export function normalize(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/(?!̃)[̀-ͯ]/g, '')
    .normalize('NFC');
}
