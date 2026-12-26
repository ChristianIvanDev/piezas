import { computeAccessibleDescription, computeAccessibleName } from 'dom-accessibility-api';

/** Lo que diría, más o menos, un lector de pantalla. Usa los mismos datos: papel, nombre, estado y descripción. Las palabras son las de NVDA. */
const PAPEL: Record<string, string> = {
  button: 'botón', textbox: 'edición', combobox: 'cuadro combinado', switch: 'conmutador', radio: 'botón de opción', tab: 'pestaña', link: 'enlace',
  dialog: 'diálogo', menu: 'menú', radiogroup: 'agrupación', tablist: 'pestañas', tabpanel: 'página de propiedades', region: 'región',
};
const papel = (el: Element): string => {
  const r = el.getAttribute('role');
  if (r) return r;
  if (el instanceof HTMLInputElement) return el.type === 'radio' ? 'radio' : 'textbox';
  return ({ BUTTON: 'button', A: 'link', DIALOG: 'dialog' } as Record<string, string>)[el.tagName] ?? '';
};
const lugar = (el: Element): string => {
  const r = papel(el);
  const caja = el.closest('[role=radiogroup],[role=menu],[role=listbox],[role=tablist]');
  if (!caja || !['radio', 'menuitem', 'option', 'tab'].includes(r)) return '';
  const todos = [...caja.querySelectorAll(r === 'radio' ? 'input[type=radio]' : `[role=${r}]`)];
  return `${todos.indexOf(el) + 1} de ${todos.length}`;
};

export function estado(el: Element): string[] {
  const a = (n: string) => el.getAttribute(n);
  const s: string[] = [];
  if (a('role') === 'switch') s.push(a('aria-checked') === 'true' ? 'activado' : 'desactivado');
  if (el instanceof HTMLInputElement && el.type === 'radio') s.push(el.checked ? 'marcado' : 'sin marcar');
  if (a('aria-expanded')) s.push(a('aria-expanded') === 'true' ? 'expandido' : 'contraído');
  if (a('role') === 'tab' && a('aria-selected') === 'true') s.push('seleccionado');
  if (a('aria-disabled') === 'true') s.push('no disponible');
  if (a('aria-invalid') === 'true') s.push('entrada inválida');
  return s;
}

export function decir(el: Element): string {
  const r = papel(el);
  const valor = el instanceof HTMLInputElement && el.type !== 'radio' ? el.value || 'en blanco' : '';
  return [computeAccessibleName(el), PAPEL[r], ...estado(el), valor, lugar(el), computeAccessibleDescription(el)].filter(Boolean).join(', ') || 'sin nombre';
}

/** Los grupos en los que se entra al pasar de un lugar a otro. */
export function entradas(antes: Element | null, ahora: Element): string[] {
  const salida: string[] = [];
  for (let e = ahora.parentElement; e; e = e.parentElement) {
    if (antes && e.contains(antes)) break;
    if (['dialog', 'menu', 'radiogroup', 'tablist'].includes(papel(e))) salida.unshift(`${computeAccessibleName(e)}, ${PAPEL[papel(e)]}`);
  }
  return salida;
}

/** Sigue lo que pasa dentro de `raiz` y avisa cada frase. Devuelve cómo dejar de escuchar. */
export function escuchar(raiz: HTMLElement, avisar: (frase: string) => void, salio: () => void): () => void {
  let antes: Element | null = null;
  const foco = (e: FocusEvent) => {
    const el = e.target as Element;
    [...entradas(antes, el), decir(el)].forEach(avisar);
    antes = el;
  };
  const fuera = (e: FocusEvent) => {
    if (e.relatedTarget && !raiz.contains(e.relatedTarget as Node)) { antes = null; salio(); }
  };
  const vigia = new MutationObserver((cambios) => {
    const foco = document.activeElement;
    const dichas = new Set<string>();
    for (const c of cambios) {
      const el = c.target instanceof Element ? c.target : c.target.parentElement;
      const viva = el?.closest('[role=status],[role=alert]');
      if (viva) { if (viva.textContent?.trim()) dichas.add(viva.textContent.trim()); continue; }
      if (c.type !== 'attributes' || el !== foco || !el) continue;
      const opcion = c.attributeName === 'aria-activedescendant' && document.getElementById(el.getAttribute('aria-activedescendant') ?? '');
      if (opcion) dichas.add(decir(opcion));
      else if (c.attributeName !== 'aria-activedescendant') dichas.add(estado(el).join(', '));
    }
    dichas.forEach((d) => d && avisar(d));
  });
  raiz.addEventListener('focusin', foco);
  raiz.addEventListener('focusout', fuera);
  vigia.observe(raiz, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-checked', 'aria-expanded', 'aria-activedescendant'] });
  return () => { raiz.removeEventListener('focusin', foco); raiz.removeEventListener('focusout', fuera); vigia.disconnect(); };
}
