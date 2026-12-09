// White-label brand config. Override any of these with VITE_SITE_* env vars
// (see .env.example); when unset, the defaults below are used.
// The <title> and <meta name="description"> in index.html are plain static
// strings on purpose — rebrand those two by editing index.html directly
// (see HANDOFF.md "White-labeling").
export const BRAND = {
  name: (import.meta.env.VITE_SITE_NAME as string | undefined) ?? 'Property Atlas',
  tagline:
    (import.meta.env.VITE_SITE_TAGLINE as string | undefined) ??
    'Homes to buy and rent across the US and Alaska — list your own property free, no agent required.',
  supportEmail: (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) ?? 'hello@example.com',
};
