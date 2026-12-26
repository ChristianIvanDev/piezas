/** Quita acentos y mayúsculas para comparar lo que alguien escribe. */
export const plano = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Las que contienen lo escrito, primero las que empiezan así. */
export function filtrar(opciones: readonly string[], escrito: string): readonly string[] {
  const busca = plano(escrito);
  if (!busca) return opciones;
  const si = opciones.filter((o) => plano(o).includes(busca));
  const empieza = (o: string) => plano(o).startsWith(busca);
  return [...si.filter(empieza), ...si.filter((o) => !empieza(o))];
}

/** Junta los identificadores que existan para `aria-describedby`. */
export const ids = (...partes: (string | false | undefined)[]): string | undefined => partes.filter(Boolean).join(' ') || undefined;

/** El siguiente lugar de una lista que da la vuelta. */
export const vuelta = (desde: number, paso: number, total: number): number => (desde + paso + total) % total;

/** Busca por las primeras letras, empezando después del lugar actual. Repetir una letra pasa a la siguiente que empieza igual. */
export function porLetras(textos: string[], escrito: string, desde: number): number {
  const letras = plano(escrito);
  if (!letras) return -1;
  const igual = [...letras].every((l) => l === letras[0]);
  const busca = igual ? letras[0]! : letras;
  const inicio = igual ? desde + 1 : desde;
  for (let i = 0; i < textos.length; i++) {
    const j = vuelta(inicio, i, textos.length);
    if (plano(textos[j]!).startsWith(busca)) return j;
  }
  return -1;
}

export const clases = (...c: (string | false | undefined)[]): string => c.filter(Boolean).join(' ');
