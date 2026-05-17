export const formatCurrency = (value: number | string) => {
  const n = Number(value) || 0;
  return `S/ ${n.toFixed(2)}`;
};

export const formatDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString();
};