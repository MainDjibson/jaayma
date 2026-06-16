# JAAYMA 🛒

**La marketplace qui connecte et fait grandir.** — DKR Consulting

Application mobile React Native (Expo SDK 55) de marketplace pour le Sénégal :
acheteurs, vendeurs, influenceurs, livreurs, gestionnaires et super admin.

## Stack

- **Expo SDK 55** + Expo Router (file-based routing)
- **Supabase** : base de données, Storage (bucket `products`), Edge Functions
- **Zustand** : state management (auth, panier, thème, langue)
- **i18n-js** : FR / EN avec switch dans le header
- **Paiements** : Wave & Orange Money via le proxy DKR Consulting
- Mode clair / sombre persistant, dégradé vert `#1B4332` → doré `#B8960C`

## Démarrage

```bash
npm install
cp .env.example .env   # puis remplir les valeurs
npx expo start
```

## Variables d'environnement (.env)

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_PAYMENT_API_KEY=...   # clé X-API-Key du proxy dkr-consulting.com
```

## Supabase

```bash
npx supabase link
npx supabase db push                          # applique supabase/migrations/
npx supabase functions deploy auth-login
npx supabase functions deploy process-order
npx supabase secrets set JWT_SECRET=<secret-fort>
```

> ⚠️ Un seul vrai user Supabase (super admin). Tous les utilisateurs de l'app
> vivent dans la table `users` (mot de passe bcrypt hashé côté Edge Function).

Créer le super admin (une fois, via SQL editor — hash bcrypt à générer) :

```sql
insert into users (full_name, email, password_hash, role)
values ('Admin', 'admin@jaayma.com', '<hash-bcrypt>', 'super_admin');
```

## Flux d'achat

1. L'acheteur paie (Wave / OM / cash) → commande créée avec `delivery_code` unique (généré serveur)
2. Le manager assigne un livreur
3. Le livreur saisit le code à la livraison → fonds répartis automatiquement :
   `vendeur = total − frais plateforme − commission influenceur`

## Structure

Voir `app/` (screens par rôle), `components/`, `services/`, `stores/`,
`supabase/` (migrations + edge functions).
