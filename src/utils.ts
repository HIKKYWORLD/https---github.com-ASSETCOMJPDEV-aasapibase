// 汎用: 3桁カンマ区切り
export function formatNumberComma(n: number | string): string {
  if (typeof n === "number") return n.toLocaleString();
  if (typeof n === "string" && n.match(/^\d+$/)) return Number(n).toLocaleString();
  return n;
}
