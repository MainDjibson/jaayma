// ─── Configuration globale JAAYMA ────────────────────────────────────────────

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://YOUR_PROJECT.supabase.co';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'YOUR_ANON_KEY';

/** Proxy de paiement DKR Consulting (même intégration que Togalma) */
export const PAYMENT_PROXY_BASE = 'https://dkr-consulting.com/api/payments';
export const PAYMENT_PROXY_API_KEY = process.env.EXPO_PUBLIC_PAYMENT_API_KEY ?? '';
export const APP_NAME = 'JAAYMA';

export const PAYMENT_SUCCESS_URL = `${PAYMENT_PROXY_BASE}/return?status=success&redirect_url=jaayma://payment/success`;
export const PAYMENT_CANCEL_URL = `${PAYMENT_PROXY_BASE}/return?status=cancelled&redirect_url=jaayma://payment/cancelled`;

/** Clés de la table platform_config */
export const CONFIG_KEYS = {
  platformFeePercent: 'platform_fee_percent',
  influencerDefaultPercent: 'influencer_default_percent',
} as const;

export const DEFAULTS = {
  platformFeePercent: 10,
  influencerDefaultPercent: 5,
};
