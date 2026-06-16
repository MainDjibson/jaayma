// NOTE: le delivery_code officiel est généré côté serveur (Edge Function
// process-order) pour éviter les collisions. Ce helper sert uniquement pour
// les codes non critiques côté client (ex: suggestion de code promo).

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCode(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}
