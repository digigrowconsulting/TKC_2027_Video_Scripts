# EverBold Production Studio — setup

## Hosting (free)
1. GitHub repository Settings → Pages → Deploy from branch → main / (root).
2. Open the published Pages URL.

## Shared database (Supabase free tier)
1. Create a Supabase project on its free plan. Free-tier limits and inactivity pauses apply.
2. Run `supabase/setup.sql` in Supabase SQL Editor.
3. In Authentication, enable Email sign-in. Create/confirm the agency and Gerry accounts.
4. In SQL Editor, assign `studio_members` access using the example INSERT statements at the bottom of `supabase/setup.sql`.
5. Put only the Supabase project URL and publishable anon key in `config.js`. Never commit service-role keys or database passwords.
6. Configure allowed redirect URLs for your GitHub Pages site.
7. Enable Realtime publication for `public.studio_videos` if you want live updates without refreshing.

## Important privacy and completeness notes
- This repository is public. Do not commit the restricted SharePoint link, private footage, or unapproved scripts.
- The current `index.html` is a local-browser preview; Supabase schema alone does not activate shared data until the UI is connected.
- Exact approved scripts are not included. They must be imported from the original approved source.
- The restricted SharePoint link should be provided only to authorised users. SharePoint permissions, not link secrecy, control access.
- No paid subscription is required within free-tier usage limits.
