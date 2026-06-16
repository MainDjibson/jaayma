// ─── Edge Function: process-order ────────────────────────────────────────────
// Création de commande avec calcul des frais + génération delivery_code côté
// serveur (anti-collision), et confirmation de livraison.
//
// POST { action: "create", buyer_id, product_id, quantity, payment_method, promo_code? }
// POST { action: "confirm_delivery", delivery_code, deliverer_id }

import { createClient, SupabaseClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode(len = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join('');
}

async function uniqueDeliveryCode(supabase: SupabaseClient): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = randomCode();
    const { data } = await supabase.from('orders').select('id').eq('delivery_code', code).maybeSingle();
    if (!data) return code;
  }
  throw new Error('Impossible de générer un delivery_code unique');
}

async function getConfigNumber(supabase: SupabaseClient, key: string, fallback: number): Promise<number> {
  const { data } = await supabase.from('platform_config').select('value').eq('key', key).maybeSingle();
  const n = data ? Number(data.value) : NaN;
  return Number.isFinite(n) ? n : fallback;
}

async function credit(
  supabase: SupabaseClient,
  userId: string,
  orderId: string,
  type: string,
  amount: number,
  description: string,
): Promise<void> {
  const { data: user } = await supabase.from('users').select('balance').eq('id', userId).single();
  const before = Number(user?.balance ?? 0);
  const after = before + amount;
  await supabase.from('users').update({ balance: after }).eq('id', userId);
  await supabase.from('transactions').insert({
    user_id: userId,
    order_id: orderId,
    type,
    amount,
    balance_before: before,
    balance_after: after,
    description,
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const body = await req.json();
    const action = body.action as string;

    // ── Création de commande ──────────────────────────────────────────────
    if (action === 'create') {
      const { buyer_id, product_id, quantity, payment_method, promo_code } = body;
      if (!buyer_id || !product_id || !quantity || !payment_method) {
        return json({ error: 'Champs requis manquants' }, 400);
      }

      const { data: product, error: pErr } = await supabase
        .from('products').select('*').eq('id', product_id).single();
      if (pErr || !product) return json({ error: 'Produit introuvable' }, 404);
      if (!product.is_active) return json({ error: 'Produit indisponible' }, 400);
      if (product.stock < quantity) return json({ error: 'Stock insuffisant' }, 400);

      const total_price = Number(product.price) * Number(quantity);
      const feePercent = await getConfigNumber(supabase, 'platform_fee_percent', 10);
      const platform_fee = (total_price * feePercent) / 100;

      // Code promo influenceur
      let influencer_id: string | null = null;
      let influencer_fee: number | null = null;
      let promoCodeUsed: string | null = null;
      if (promo_code) {
        const { data: promo } = await supabase
          .from('promo_codes')
          .select('*')
          .eq('code', String(promo_code).toUpperCase().trim())
          .eq('is_active', true)
          .maybeSingle();
        if (!promo) return json({ error: 'Code promo invalide' }, 400);
        const infPercent = await getConfigNumber(supabase, 'influencer_default_percent', 5);
        influencer_id = promo.influencer_id;
        influencer_fee = (total_price * infPercent) / 100;
        promoCodeUsed = promo.code;
        await supabase.from('promo_codes')
          .update({ usage_count: promo.usage_count + 1 })
          .eq('id', promo.id);
      }

      const delivery_code = await uniqueDeliveryCode(supabase);

      const { data: order, error: oErr } = await supabase
        .from('orders')
        .insert({
          buyer_id,
          seller_id: product.seller_id,
          product_id,
          quantity,
          unit_price: product.price,
          total_price,
          platform_fee,
          influencer_id,
          influencer_fee,
          promo_code: promoCodeUsed,
          status: 'pending',
          delivery_code,
          payment_method,
          payment_status: payment_method === 'cash' ? 'pending' : 'pending',
        })
        .select()
        .single();
      if (oErr) return json({ error: oErr.message }, 400);

      await supabase.from('products')
        .update({ stock: product.stock - quantity })
        .eq('id', product_id);

      await supabase.from('deliveries').insert({
        order_id: order.id,
        address_dropoff: body.address_dropoff ?? null,
        delivery_code,
        status: 'assigned',
      });

      return json({ order });
    }

    // ── Confirmation de livraison par code ────────────────────────────────
    if (action === 'confirm_delivery') {
      const { delivery_code, deliverer_id } = body;
      if (!delivery_code) return json({ error: 'Code requis' }, 400);

      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('delivery_code', String(delivery_code).toUpperCase().trim())
        .maybeSingle();
      if (!order) return json({ error: 'Code de livraison invalide' }, 404);
      if (order.status === 'delivered') return json({ error: 'Commande déjà livrée' }, 400);

      await supabase.from('orders')
        .update({ status: 'delivered', payment_status: order.payment_method === 'cash' ? 'succeeded' : order.payment_status })
        .eq('id', order.id);

      await supabase.from('deliveries')
        .update({ status: 'delivered', deliverer_id: deliverer_id ?? null })
        .eq('order_id', order.id);

      // Répartition des fonds
      const sellerNet = Number(order.total_price) - Number(order.platform_fee ?? 0) - Number(order.influencer_fee ?? 0);
      await credit(supabase, order.seller_id, order.id, 'sale_credit', sellerNet, `Vente commande ${order.delivery_code}`);
      if (order.influencer_id && order.influencer_fee) {
        await credit(supabase, order.influencer_id, order.id, 'commission', Number(order.influencer_fee), `Commission code ${order.promo_code}`);
      }

      return json({ success: true, order_id: order.id });
    }

    return json({ error: 'Action inconnue' }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Erreur serveur' }, 500);
  }
});
