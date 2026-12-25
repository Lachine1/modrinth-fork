# Fork notes

Fork of the Modrinth monorepo (`modrinth/code`), scoped to the desktop **app**
(`apps/app`, `apps/app-frontend`, `packages/app-lib`, shared UI in
`packages/ui` / `packages/assets`). The website and Labrinth backend are
untouched.

## No ads

- The Tauri ads plugin (`apps/app/src/api/ads.rs`) is an inert stub: it keeps
  its command surface so the `ads` capability resolves, but never creates the
  ads webview, never loads `modrinth.com/wrapper/app-ads-cookie`, and never
  shows a consent prompt. The occlusion helpers and consent scripts are deleted.
- `apps/app-frontend/src/helpers/ads.js` is a no-op stub with the same exports.
- Removed from the UI: the sidebar promotion slot (ad placeholder + Modrinth+
  upsell, `promotion.vue` deleted), the ads-consent popup and window show/hide
  watch in `App.vue`, the privacy-settings ads-consent section, and the
  troubleshooting "Report an ad" section. `showAds` / `adConsentAvailable`
  page-context values are now constant `false`.

## Cracked accounts and token login

Accounts are managed in the sidebar accounts card (and in the
"Minecraft required" modal):

- **Add cracked account** — offline login with just a username (3–16 chars,
  letters/numbers/underscore). The UUID is the classic Java offline UUID
  (`UUID.nameUUIDFromBytes("OfflinePlayer:" + name)`, i.e. MD5 with version-3
  bits), the access token is the placeholder `"0"`, and there is no refresh
  token, so the account never expires and never calls Mojang. It only works
  on servers running in offline mode. Internally `Credentials::is_cracked()`
  (serialized to the frontend as `cracked: true`, shown as a "Cracked"
  badge) detects these; refresh and online-profile fetching are skipped.
- **Add with refresh token** — paste a Microsoft refresh token to exchange it
  for a Minecraft session (the rotated token is stored and renewed like a
  browser sign-in), or paste a Minecraft services access token (JWT) to use
  it directly until it expires.

Backend: `login_cracked` / `login_with_token` in
`packages/app-lib/src/state/minecraft_auth.rs` (token exchange factored into
`credentials_from_refresh_token`, shared with session renewal), exposed via
`packages/app-lib/src/api/minecraft_auth.rs` and the `login_cracked` /
`login_with_token` Tauri commands in `apps/app/src/api/auth.rs`.
Microsoft browser sign-in is unchanged.

## Red accent

`--color-brand` (the accent used by the logo, selected states, focus rings,
loading/splash gradients) now resolves to the red palette instead of green
in `packages/assets/styles/variables.css` (light, dark, OLED, and retro
themes; `--color-green` itself is untouched so semantic success states stay
green). Primary call-to-action buttons that hard-coded `color="green"`
(play/install/update-all/save/confirm across `packages/ui` layouts and the
app frontend) now use `color="brand"`.

## Windows builds and releases

- Tauri plugin ACLs are generated from `apps/app/build.rs`: a command added to a
  plugin's `invoke_handler` in `apps/app/src/api/**` must also be listed in that
  plugin's `InlinedPlugin::new().commands(&[...])` or the app rejects it at
  runtime with `Command plugin:<name>|<command> not allowed by ACL`.
  `scripts/check-tauri-acl.mjs` checks this (run by the release workflow).
- `.github/workflows/fork-windows-release.yml` builds the Windows x64 NSIS
  installer (`pnpm --filter=@modrinth/app run tauri build --bundles nsis`) on
  GitHub-hosted `windows-latest` and publishes it to GitHub Releases on every
  push to `fork/red-noads-cracked` (or via `workflow_dispatch`).
  - Version: `<latest upstream v* tag>-fork.<run_number>` (e.g.
    `0.24.2-fork.2`), released under tag `v<version>`.
  - Uses `packages/app-lib/.env.prod` (production Modrinth API) and the stock
    `apps/app/tauri.conf.json` (identifier `ModrinthApp`, product name
    `Modrinth App`, NSIS `installMode: currentUser`), so the installer
    recognises an existing Modrinth App install and replaces it in place. App
    data in `%APPDATA%/ModrinthApp` is kept.
  - The stock config does not enable Tauri's `updater` feature or updater
    artifacts (the fork does not have Modrinth's updater signing key), so the
    in-app updater is disabled; update by running a newer setup exe.
- `.github/workflows/fork-sync-upstream.yml` runs daily (05:00 UTC): it fetches
  `modrinth/code` `main`, merges it into `fork/red-noads-cracked`, pushes the
  branch, and triggers a new Windows release build. If the merge conflicts it
  aborts, uploads the conflicted file list, and opens an issue instead of
  pushing.
