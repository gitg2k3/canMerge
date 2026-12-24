// Tool inputs in `?r=` so a result link can be shared. Not secret: the page is noindex when r is present.
export const encodeR = (v: unknown) => btoa(encodeURIComponent(JSON.stringify(v)));
export function decodeR<T>(r: string | undefined): T | undefined {
  if (!r) return undefined;
  try { return JSON.parse(decodeURIComponent(atob(r))) as T; } catch { return undefined; }
}
