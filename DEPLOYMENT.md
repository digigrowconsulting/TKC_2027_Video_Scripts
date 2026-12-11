# EverBold Production Studio — setup

## Hosting (free)
1. GitHub repository Settings → Pages → Deploy from branch → main / (root).
2. Open the published Pages URL.

## Shared database (Supabase free tier)
1. Create a Supabase project on its free plan. Free-tier limits and inactivity pauses apply.
2. Run `supabase/setup.sql` and then `supabase/settings.sql` in Supabase SQL Editor.
3. In Authentication, enable Email sign-in. Create/confirm the agency and Gerry accounts.
4. In SQL Editor, assign `studio_members` access using the example INSERT statements at the bottom of `supabase/setup.sql`.
5. Put only the Supabase project URL and publishable anon key in `config.js`. Never commit service-role keys or database passwords.
6. Configure allowed redirect URLs for your GitHub Pages site.
7. Enable Realtime publication for `public.studio_videos` for automatic updates.\n8. Log in as an approved agency user, paste the restricted SharePoint URL in Settings, and import the approved scripts.\n9. Test Gerry's login and upload permissions using his own account.

## Important privacy and completeness notes
- This repository is public. Do not commit the restricted SharePoint link, private footage, or unapproved scripts.
- The frontend automatically enables login and shared database sync after you enter the Supabase URL and publishable anon key in `config.js`. Without configuration it remains a browser-local preview.\n- In Settings, an agency user can paste the restricted SharePoint link; it will be stored in a member-only Supabase table, not in the public GitHub repository.\n- Gerry should sign in with his own `gerry@thekickcompany.com` account.\n- The initial 18 exact approved scripts must be imported by EverBold from the signed-off originals.
- Exact approved scripts are not included. They must be imported from the original approved source.
- The restricted SharePoint link should be provided only to authorised users. SharePoint permissions, not link secrecy, control access.
- No paid subscription is required within free-tier usage limits.
