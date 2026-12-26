/** Teclas en pantalla para probar desde un teléfono: hacen lo mismo que haría el navegador con las de verdad. */
const visible = (e: HTMLElement) => e.getClientRects().length > 0 && !e.closest('[inert]');

export function enfocables(raiz: ParentNode): HTMLElement[] {
  return [...raiz.querySelectorAll<HTMLElement>('a[href],button,input,[tabindex]')].filter((e) => {
    if (e.tabIndex < 0 || (e as HTMLButtonElement).disabled || !visible(e)) return false;
    if (!(e instanceof HTMLInputElement) || e.type !== 'radio' || e.checked) return true;
    const grupo = [...raiz.querySelectorAll<HTMLInputElement>('input[type=radio]')].filter((r) => r.name === e.name);
    return !grupo.some((r) => r.checked) && grupo[0] === e;
  });
}

export function pulsar(tecla: string, raiz: HTMLElement): void {
  const el = document.activeElement as HTMLElement | null;
  const dentro = !!el && raiz.contains(el);
  const dialogo = raiz.querySelector<HTMLDialogElement>('dialog[open]');
  const [key, shiftKey] = tecla === 'Atrás' ? ['Tab', true] : [tecla, false];
  if (dentro) {
    const sigue = el.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
    if (!sigue) return;
  }
  if (key === 'Tab') {
    const todos = enfocables(dialogo ?? raiz);
    const i = todos.indexOf(document.activeElement as HTMLElement);
    const j = i < 0 ? (shiftKey ? todos.length - 1 : 0) : i + (shiftKey ? -1 : 1);
    if (todos[j]) todos[j].focus();
    else if (dialogo) todos[shiftKey ? todos.length - 1 : 0]?.focus();
    else (document.querySelector('[data-salida]') as HTMLElement | null)?.focus();
  } else if (key === 'Escape' && dialogo) {
    if (dialogo.dispatchEvent(new Event('cancel', { cancelable: true }))) dialogo.close();
  } else if (!dentro) return;
  else if ((key === 'Enter' || key === ' ') && el.matches('button,a[href]')) el.click();
  else if (el instanceof HTMLInputElement && el.type === 'radio') {
    const grupo = [...raiz.querySelectorAll<HTMLInputElement>('input[type=radio]')].filter((r) => r.name === el.name);
    if (key === ' ') el.click();
    const paso = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0;
    const otro = paso && grupo[(grupo.indexOf(el) + paso + grupo.length) % grupo.length];
    if (otro) { otro.focus(); otro.click(); }
  }
}
