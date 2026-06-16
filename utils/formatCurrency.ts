/** Formate un montant en FCFA : 12500 → "12 500 FCFA" */
export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} FCFA`;
}
