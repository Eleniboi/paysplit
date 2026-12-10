# Tool-choice writeup

| Choice | Why |
|---|---|
| **React Native with Expo (managed)** | One codebase for Android and iOS, instant device testing through Expo Go, and no native toolchain to set up. The brief allowed cross-platform and a three-day limit, so I picked the fastest route to a real device. |
| **TypeScript** | Types catch API-shape mistakes at compile time. Strict checks (`tsc --noEmit`) ran before every commit. |
| **Expo Router** | File-based navigation, with auth and tab groups that match the app's structure, and typed routes. |
| **Axios** | A single configured client with an interceptor for the auth header and consistent error objects. |
| **TanStack Query** | Server-state caching, retries with backoff, refetch on reconnect and pull-to-refresh. It covers the brief's connectivity requirements without hand-written loading flags. |
| **@react-native-community/netinfo** | Reliable online/offline detection to drive the offline banner and the query online manager. |
| **Expo SecureStore** | Keychain/Keystore-backed storage for tokens, as the brief requires. |
| **Expo Image Picker** | Camera capture for KYC document and selfie uploads, with quality reduced to stay under the API's 2 MB limit. |
| **React Context for session** | Auth state is small and global, so Context needs no extra dependency. Server data lives in TanStack Query, not in a global store. |

## Trade-offs
- Chose breadth with consistent states over a few perfect screens, then recorded what is unverified in the README.
- Used defensive field reads where the API contract did not document responses.
- Did not add Redux or Zustand, since TanStack Query plus one Context covered all state.
