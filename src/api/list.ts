// Accepts a plain array or a paginated wrapper such as { data: [] }, { items: [] }, { tickets: [] }, { results: [] }
export function toList<T = any>(payload: any): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    for (const k of ['data', 'items', 'tickets', 'results', 'rows', 'comments', 'users', 'categories']) {
      if (Array.isArray(payload[k])) return payload[k];
    }
  }
  return [];
}
