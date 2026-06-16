import type { UserRole } from '@/types';

export const ROUTES = {
  login: '/(auth)/login',
  register: '/(auth)/register',
  home: '/(app)',
  cart: '/(app)/cart',
  profile: '/(app)/profile',
  notifications: '/(app)/notifications',
  sellerDashboard: '/(app)/seller/dashboard',
  influencerDashboard: '/(app)/influencer/dashboard',
  delivererDashboard: '/(app)/deliverer/dashboard',
  managerDashboard: '/(app)/manager/dashboard',
  adminDashboard: '/(app)/admin/dashboard',
} as const;

/** Route d'accueil par rôle après login */
export const HOME_BY_ROLE: Record<UserRole, string> = {
  super_admin: ROUTES.adminDashboard,
  manager: ROUTES.managerDashboard,
  seller: ROUTES.sellerDashboard,
  buyer: ROUTES.home,
  deliverer: ROUTES.delivererDashboard,
  influencer: ROUTES.influencerDashboard,
};
