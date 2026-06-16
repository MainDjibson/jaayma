// ─── Palette JAAYMA — vert foncé → doré ─────────────────────────────────────

export const GRADIENT = {
  /** Dégradé principal 4 stops ultra-fluide vert foncé → doré */
  primary: ['#1B4332', '#2D6A4F', '#7A8C3A', '#B8960C'] as const,
  /** Variante inversée */
  primaryReverse: ['#B8960C', '#7A8C3A', '#2D6A4F', '#1B4332'] as const,
  /** Dégradé subtil pour les surfaces */
  soft: ['#1B4332', '#3B6E50'] as const,
  /** Dégradé doré pur pour les highlights */
  gold: ['#C9A227', '#B8960C', '#8A6D0A'] as const,
};

export const PALETTE = {
  green: '#1B4332',
  gold: '#B8960C',
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
};

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  accent: string;
  success: string;
  error: string;
  warning: string;
}

export const LIGHT: ThemeColors = {
  background: '#F9F6EE',
  surface: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#6B6B6B',
  border: '#E5E0D3',
  accent: PALETTE.gold,
  success: PALETTE.success,
  error: PALETTE.error,
  warning: PALETTE.warning,
};

export const DARK: ThemeColors = {
  background: '#0D1B12',
  surface: '#1C2B1F',
  text: '#F0EDD4',
  textSecondary: '#A0A89A',
  border: '#2E4233',
  accent: PALETTE.gold,
  success: PALETTE.success,
  error: PALETTE.error,
  warning: PALETTE.warning,
};

export const RADIUS = { standard: 12, card: 20 };
