/** Small helpers for a page's controls (the examples' SliderControl, toggles, loading overlay). */
import type { AddProgressCallbacks } from '@mapconductor/astro-sdk/client';

/** `<SliderControl id>`: calls `onChange` with each new value (debounced if `debounce` ms). */
export function onSlider(id: string, onChange: (value: number) => void, signal: AbortSignal, debounce = 0): void {
  const input = document.querySelector<HTMLInputElement>(`#${CSS.escape(id)} input[type=range]`);
  if (!input) throw new Error(`No <SliderControl id="${id}">`);
  let timer: ReturnType<typeof setTimeout> | undefined;
  input.addEventListener('input', () => {
    const value = parseFloat(input.value);
    if (!debounce) { onChange(value); return; }
    clearTimeout(timer);
    timer = setTimeout(() => onChange(value), debounce);
  }, { signal });
}

/** A checkbox (or any input) by id: `onChange(checked)`. */
export function onToggle(id: string, onChange: (checked: boolean) => void, signal: AbortSignal): void {
  const input = document.getElementById(id) as HTMLInputElement | null;
  if (!input) throw new Error(`No input #${id}`);
  input.addEventListener('change', () => onChange(input.checked), { signal });
}

/**
 * `<LoadingOverlay id>` + the examples' useLoadingOverlay: `bind(key)` returns
 * onAddStart / onAddEnd for one collection; the overlay shows while any is adding
 * (after 150 ms, so short loads do not flash it).
 */
export function loadingOverlay(id: string) {
  const el = document.getElementById(id);
  const active = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const update = () => {
    if (!el) return;
    clearTimeout(timer);
    if (active.size === 0) { el.hidden = true; return; }
    timer = setTimeout(() => { el.hidden = active.size === 0; }, 150);
  };
  return {
    bind(key: string): AddProgressCallbacks {
      return {
        onAddStart: () => { active.add(key); update(); },
        onAddEnd: () => { active.delete(key); update(); },
      };
    },
  };
}
