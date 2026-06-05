/** Texto del badge del carrito en el menú inferior. */
export function formatCartBadge(count: number): string {
  if (count <= 0) return ''
  if (count > 10) return '9+'
  return String(count)
}
