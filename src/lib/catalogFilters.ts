/** ID virtual para el filtro "Destacados" en el catálogo. */
export const FEATURED_CATEGORY_ID = -1

export function isRealCategoryId(id: number | null): id is number {
  return id != null && id > 0
}
