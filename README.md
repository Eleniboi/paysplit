# PaySplit Mobile

**Demo video:** https://drive.google.com/file/d/1gHI8VPyLSkFuf9GENNkQDRPnEfogOtpY/view?usp=drivesdk


React Native (Expo) app for PaySplit, a salary-splitting product. It consumes the provided PaySplit API.

## Run it

1. `npm install`
2. Copy `.env.example` to `.env` (the API base URL is already filled in, including `/api/v1`).
3. `npx expo start -c`, then scan the QR code with **Expo Go** on Android or iOS.

Requirements: Node 20+, the Expo Go app, and a network connection.

## What is built

| Area | Status |
|---|---|
| Sign up, email verification, password creation, login, session restore, logout | Built and tested against the live API |
| Dashboard (setup progress, salary account, allocation tiles, pull to refresh) | Built and tested |
| Wallets (list, create with category, colour, optional target) | Built and tested |
| KYC (profile, BVN/NIN, international document upload, selfie liveness) | Built; see "Known limitations" |
| Beneficiaries (bank search, manual account verification, list, create) | Built; blocked by KYC, see below |
| Split rules (list, builder with validation, Run Now) | Built; blocked by KYC, see below |
| Transactions (list, detail, CSV export) | Built; no data yet on my account |
| Settings (profile, email notification toggles, sign out) | Built |

## Architecture

- `app/` routes (Expo Router, file based): auth group, tabs, and stack screens.
- `src/features/<feature>/` API functions and types per feature.
- `src/services/api/client.ts` one Axios client; the request interceptor attaches the access token.
- `src/services/storage/tokenStorage.ts` token access, backed by Expo SecureStore.
- `src/features/authentication/context/AuthContext.tsx` single session provider (login, logout, restore).
- `src/components/` shared Loading, Empty and Error views and the offline banner.
- `src/utils/` money formatting and API error normalisation.

## Resilience

- TanStack Query for caching, request de-duplication, pull-to-refresh and retries (two retries with backoff for network and 5xx errors; no retries for 4xx).
- NetInfo drives an offline banner and pauses and resumes queries when connectivity changes.
- Every data screen has loading, empty, error (with retry) and success states.
- API validation errors arrive as arrays; a single `getErrorMessage` helper turns them into readable text, which fixed a crash caused by passing arrays to `Alert.alert`.
- Access and setup tokens live only in SecureStore. No secrets are in the app bundle; only the public API URL is configured.

## Known limitations (honest status)

- **KYC could not be completed.** The sandbox rejected the ID numbers I tried and the account hit the daily attempt limit. The screens, validation and the server's error messages are implemented, but I did not see an approved KYC.
- **The backend enforces KYC before** beneficiary account lookup and split-rule saving (the server replies "complete identity verification (KYC) to use this feature"). The PRD allows configuring these before KYC, so this is stricter than the spec. As a result, beneficiary creation, rule saving and Run Now were not verified end to end. The UI surfaces the server message and links to KYC.
- Money is assumed to be integer kobo, based on the API examples; I could not confirm it against a funded account.
- The percentage method string (`percentage`) and its value unit were not documented and are unconfirmed.
- Transaction and wallet screens read balance and amount fields defensively because response shapes were undocumented. They were only seen empty.
- Query cache is in memory only. Offline mode keeps data for the current session; it does not survive an app restart.
- Not done: wallet detail and edit, beneficiary detail, rule edit/pause/delete, PDF statements, profile photo, push notifications, automated tests.

## What I would do next

1. Get sandbox KYC working, then test beneficiary, rule and Run Now end to end.
2. Persist the query cache for true offline-first behaviour.
3. Add wallet and rule detail screens, edit and pause actions.
4. Unit tests for money helpers and error mapping, and integration tests for the forms.

- The UI was built from the API and PRD without access to the mobile Figma, so visual fidelity to the design is not claimed.
- The notification bell is a static indicator; the notification feed screen is not built.
- Wallet, beneficiary and rule edit, pause and delete actions, transaction filters and search, and automated tests are not built.

Demo video (with poor-connectivity scene): <https://drive.google.com/file/d/1gHI8VPyLSkFuf9GENNkQDRPnEfogOtpY/view?usp=drivesdk>
