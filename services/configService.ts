import { supabase } from './supabase';
import { CONFIG_KEYS, DEFAULTS } from '@/constants/config';

export interface PlatformSettings {
  platformFeePercent: number;
  influencerDefaultPercent: number;
}

export async function fetchSettings(): Promise<PlatformSettings> {
  const { data, error } = await supabase.from('platform_config').select('key, value');
  if (error) throw new Error(error.message);
  const map = new Map((data ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));
  return {
    platformFeePercent: Number(map.get(CONFIG_KEYS.platformFeePercent) ?? DEFAULTS.platformFeePercent),
    influencerDefaultPercent: Number(
      map.get(CONFIG_KEYS.influencerDefaultPercent) ?? DEFAULTS.influencerDefaultPercent,
    ),
  };
}

export async function updateSetting(key: string, value: string, updatedBy: string): Promise<void> {
  const { error } = await supabase
    .from('platform_config')
    .upsert({ key, value, updated_by: updatedBy, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}
