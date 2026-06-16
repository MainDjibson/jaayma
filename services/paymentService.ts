// ─── Proxy de paiement DKR Consulting ────────────────────────────────────────
// Même intégration que Togalma : tous les appels passent par
// https://dkr-consulting.com/api/payments avec le header X-API-Key.

import * as WebBrowser from 'expo-web-browser';
import {
  PAYMENT_PROXY_BASE,
  PAYMENT_PROXY_API_KEY,
  PAYMENT_SUCCESS_URL,
  PAYMENT_CANCEL_URL,
  APP_NAME,
} from '@/constants/config';

async function proxyFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${PAYMENT_PROXY_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': PAYMENT_PROXY_API_KEY,
      ...(options.headers ?? {}),
    },
  });

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    body = { error: `HTTP ${res.status} — réponse non-JSON` };
  }

  if (!res.ok) {
    const b = body as { error?: string; message?: string };
    throw new Error(b.error || b.message || `Proxy erreur ${res.status}`);
  }
  return body as T;
}

export interface PaymentSession {
  paymentId: string;
  paymentUrl: string;
}

/** Crée une session Wave */
export async function createWaveSession(amount: number): Promise<PaymentSession> {
  const data = await proxyFetch<{ payment_id: string; wave_launch_url: string }>('/wave/checkout', {
    method: 'POST',
    body: JSON.stringify({
      amount: String(Math.round(amount)),
      currency: 'XOF',
      app_name: APP_NAME,
      success_url: PAYMENT_SUCCESS_URL,
      error_url: PAYMENT_CANCEL_URL,
    }),
  });
  if (!data.payment_id || !data.wave_launch_url) {
    throw new Error('Réponse proxy Wave incomplète');
  }
  return { paymentId: data.payment_id, paymentUrl: data.wave_launch_url };
}

/** Crée une session Orange Money */
export async function createOrangeMoneySession(amount: number): Promise<PaymentSession> {
  const data = await proxyFetch<{ payment_id: string; deepLink?: string; payment_url?: string }>(
    '/orange/checkout',
    {
      method: 'POST',
      body: JSON.stringify({
        amount: String(Math.round(amount)),
        currency: 'XOF',
        app_name: APP_NAME,
        success_url: PAYMENT_SUCCESS_URL,
        error_url: PAYMENT_CANCEL_URL,
      }),
    },
  );
  const url = data.deepLink ?? data.payment_url;
  if (!data.payment_id || !url) {
    throw new Error('Réponse proxy Orange Money incomplète');
  }
  return { paymentId: data.payment_id, paymentUrl: url };
}

/** Interroge le statut d'un paiement */
export async function getPaymentStatus(paymentId: string): Promise<{ paid: boolean; status: string }> {
  const data = await proxyFetch<{ status: string }>(`/${paymentId}/status`);
  switch (data.status) {
    case 'completed':
    case 'succeeded':
      return { paid: true, status: 'succeeded' };
    case 'failed':
      return { paid: false, status: 'failed' };
    case 'cancelled':
      return { paid: false, status: 'cancelled' };
    default:
      return { paid: false, status: data.status };
  }
}

/**
 * Ouvre l'interface de paiement et attend le retour (302 → jaayma://payment/*).
 * Renvoie true si le retour indique un succès, puis vérifie via polling.
 */
export async function openPaymentAndWait(session: PaymentSession): Promise<boolean> {
  const result = await WebBrowser.openAuthSessionAsync(session.paymentUrl, 'jaayma://payment');
  if (result.type === 'success' && result.url.includes('payment/success')) {
    const { paid } = await getPaymentStatus(session.paymentId);
    return paid;
  }
  // Fallback : certains wallets ferment le browser sans deep link propre
  const { paid } = await getPaymentStatus(session.paymentId);
  return paid;
}
