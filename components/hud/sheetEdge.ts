/**
 * Where the place's sheet stands on a phone: the top edge of its box, in pixels
 * from the top of the window, or null while there is no sheet. The sheet
 * writes it as it moves; the camera reads it each frame to keep the landmark
 * in the middle of the screen above it, and the tour bar stands on it through
 * the `--sheet-top` custom property on <html>. A single value, not a store:
 * nothing re-renders when it changes.
 */
let top: number | null = null

/** The custom property on <html> that carries the sheet's top edge to CSS. */
export const SHEET_TOP_VAR = '--sheet-top'

export const placeSheet = {
  top: (): number | null => top,
  set(next: number | null): void {
    top = next
    if (typeof document === 'undefined') return
    const root = document.documentElement.style
    if (next === null) root.removeProperty(SHEET_TOP_VAR)
    else root.setProperty(SHEET_TOP_VAR, `${next}px`)
  },
}
