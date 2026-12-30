# Strava API review: checklist and plan

Status on 2026-12-30: **not ready to submit.** Do not submit the review form before the blocking items in section 4 are closed.

Tracking issue: #75. The owner validated the attestations and the heatmap on 2026-11-29.

## 1. Summary

- Effortprint has the self-service capacity of 10 athletes. More athletes need a Strava review. Strava can refuse, and gives no review time.
- The heatmap reads only the data of the connected athlete, shows it only to that athlete, keeps no location data, and stops reusing activity snapshots after 48 hours. The public privacy page and footer link are in place. Consent, revocation and cleanup still need review.
- **The onchain attestations are the main risk.** An attestation writes a Strava segment ID and an effort date to Linea. The record is public, permanent and readable by other apps. The 2026 API Policy prohibits disclosure of Strava Data to third parties (§5.10), storage outside a 7-day cache (§6.2), Persistent Indexes (§5.5), and requires deletion on request (§2.5, §6.3, §7.4). An immutable public record cannot meet these rules. The contract fee is a second risk (§5.8).
- Recommendation: before the submission, get a written position from developers@strava.com on the attestations. If Strava does not accept them, submit the review for the heatmap only, and turn off the attestations for athletes beyond the owner.

This document is a reading of public texts, not legal advice.

## 2. Sources

Read on 2026-12-04. On 2026-12-30 the public API Policy still showed an effective date of June 1, 2026, and the onboarding documentation still described review after ten connected athletes. The public documentation does not verify this app’s private settings or grant it an exception.

| Source | Version | Use |
| --- | --- | --- |
| [Getting started](https://developers.strava.com/docs/getting-started/) | Online | Capacity ladder, review form, webhook note |
| [Rate limits](https://developers.strava.com/docs/rate-limits/) | Online | Limits and headers |
| [API Agreement](https://www.strava.com/legal/api) | 2026, effective 2026-06-01 | Contract terms |
| [API Policy](https://www.strava.com/legal/api_policy) | 2026, effective 2026-06-01 | Data rules (section numbers below) |
| [Brand guidelines](https://developers.strava.com/guidelines/) | Online | Button, logos, "View on Strava" |
| [Webhooks](https://developers.strava.com/docs/webhooks/) | Online | Subscription and deauthorization events |
| [Authentication](https://developers.strava.com/docs/authentication/) | Online | Scopes, tokens, `/oauth/revoke` |

Strava can change these texts at any time (Agreement, preamble and 14.4.1). Read them again on the day of the submission.

## 3. Current facts of the application

| Topic | Fact | Evidence |
| --- | --- | --- |
| Capacity | 10 athletes, tier Standard, read limit 200 / 15 min and 2,000 / day | Strava API settings, 2026-11-21 |
| Scope | `read,activity:read_all` | `packages/frontend/src/components/StravaLoginButton/StravaLoginButton.tsx` |
| Token | Access token in `sessionStorage`, about 6 hours. No refresh token goes to the browser or to a store. | `packages/functions/src/auth.ts`, `StravaAuthProvider.tsx` |
| Heatmap cache | `localStorage`, per athlete. Fields: id, name, sport type, local start date, distance, moving time. No location or polyline. Discarded at logout or on the first read at least 48 hours after a full sync. | `packages/frontend/src/utils/activityStore.ts`, `utils/heatmap.ts` |
| Full sync | At most one each 24 hours; it replaces the cache | `hooks/useHeatmapSync.ts` |
| Attestation check | `sign` function reads the activity with the token of the athlete, checks the owner, returns an EIP-712 signature. It stores nothing. | `packages/functions/src/sign.ts` |
| Onchain payload | Wallet address, segment ID, completion date (Verax schema `SCHEMA_ID`) | `packages/shared/src/constants.ts`, `packages/contracts/src/StravaPortal.sol` |
| Fee | Portal fee, default 0.0001 ETH, paid by the athlete | `StravaPortal.sol` (`fee`) |
| Deauthorization | No webhook. Logout clears the local cache. The About page links to Strava "My Apps". | `About.tsx`, `StravaAuthProvider.tsx` |
| Privacy text | Dedicated `/privacy` page linked from the footer. The page describes scopes, cache, revocation and permanent onchain publication. | `Privacy.tsx`, `Footer.tsx` |
| Public URL | `https://alainnicolas.fr/effortprint/`, served through the portfolio proxy. The OAuth redirect on this host is `/effortprint/oauth`. | `main.tsx`, `StravaLoginButton.tsx`, `constants.ts` |
| Analytics | Google Analytics after an opt-in banner, on `alainnicolas.fr` only. It sends page paths, not `/oauth`. Insights on the other hosts, when enabled. | `public/project-analytics.js`, `hooks/useInsights.ts` |
| Brand | "Connect with Strava" button, "Powered by Strava" in the footer, "View on Strava" in the heatmap day panel. Name has no "Strava". | Screenshots 01, 02, 03 |

## 4. Checklist

Status: **OK** (meets the rule), **Gap** (change needed), **Block** (blocks the submission), **Check** (owner must confirm).

### 4.1 Access and capacity

| # | Requirement | Source | Status | Action |
| --- | --- | --- | --- | --- |
| A1 | Strava subscription on the developer account | Getting started; Policy §3.3 | Check | Confirm the subscription is active. |
| A2 | Application near its capacity of 10 before the review | Rate limits; Policy §3.6 | Check | Record the connected athlete count on the settings page on the day of the submission. |
| A3 | Callback domain is the production domain | Getting started | Check | Confirm `alainnicolas.fr` (redirect `/effortprint/oauth`) in the API settings. |
| A4 | No rate-limit circumvention | Policy §3.7 | OK | One client ID, no token pool. |
| A5 | Efficient API use (Strava says apps under 100 users rarely need more limits) | Rate limits | OK | Heatmap: 1 request per 200 activities, full sync once a day. |
| A6 | Throttle with the rate-limit headers | Rate limits | Gap | Read `X-ReadRateLimit-Usage` and stop a backfill near the 15-minute limit. 429 handling exists already. |

### 4.2 Consent, privacy and support

| # | Requirement | Source | Status | Action |
| --- | --- | --- | --- | --- |
| P1 | Express authorization before any access, with data types, collection, withdrawal and deletion | Policy §2.1, §7.2 | Gap | Add a short consent text next to each Connect button with a link to the privacy policy. |
| P2 | A lawful privacy policy (GDPR, UK GDPR), linked prominently | Policy §7.3 | Block | `/privacy` and the footer link are live. Add the policy to the consent flow and complete the policy gaps below. |
| P3 | Privacy policy states that Strava can use Usage Data | Policy §6.5 | Block | Include in `/privacy`. |
| P4 | Privacy policy discloses Personal Data sent to Strava | Policy §7.5 | Block | Include in `/privacy` (OAuth code, token, requests). |
| P5 | Support contact and account links | Policy §2.4 | Gap | Add a contact address in the footer and in `/privacy`. |
| P6 | Terms of service do not conflict with the Agreement and contain third-party disclaimers | Policy §9.1, §9.2 | Gap | Publish short terms, or confirm with Strava that a free app with no account needs none. |
| P7 | Subprocessor list on request | Policy §7.7 | Gap | List Netlify, the `alainnicolas.fr` proxy, Google Analytics, Insights, Infura and Reown in `/privacy`. |
| P8 | Show the scope need before and after the authorization; check the granted scope | Authentication | Gap | Read `scope` from the token response; show an error if `activity:read_all` is missing. |

### 4.3 Data display, storage and deletion

| # | Requirement | Source | Status | Action |
| --- | --- | --- | --- | --- |
| D1 | Show the data of a user only to that user | Agreement highlights; Policy §2.3, §6.2 | OK for the heatmap | The export is an image the athlete makes and shares by their own action. Ask Strava if this is acceptable (Q2). |
| D2 | Cache 7 days at most | Policy §6.2 | OK | `MAX_AGE_MS` in `activityStore.ts`. |
| D3 | Remove from the cache a resource that Strava no longer returns, immediately | Policy §6.2 | Gap | A full sync replaces the cache, but only once a day. Also remove an activity when a request for it returns 404. |
| D4 | Reflect deletions on Strava within 48 hours | Policy §6.3 | Gap | Expiry at 48 hours prevents reusing the persisted snapshot on its next read. Test deletion while a tab stays open, and validate cleanup on revocation. |
| D5 | Delete on request or on revocation, confirm in writing, within 30 days | Policy §2.5, §7.4 | Gap | Server: nothing stored. Browser: clear the cache on any 401 or 403. Add a "Delete my data" action that clears the cache and calls `/oauth/revoke`, then shows a confirmation. |
| D6 | No location data cached or stored | Policy §5.7 | OK | Not in `StoredActivity`. |
| D7 | No Persistent Index, no bulk export, no AI use | Policy §5.3, §5.5, §5.6 | OK for the heatmap | No server store, no AI processing. |
| D8 | Deauthorization webhook | Getting started (webhooks section); reported review criterion | Block | Add a Netlify function for the subscription (GET challenge, POST events). On `authorized: "false"`, log and acknowledge. With no server data, the webhook has nothing to delete, but Strava expects it. |
| D9 | Use `/oauth/revoke` (only endpoint from 2027-06-01) | Authentication | Gap | Use it in D5. |
| D10 | No Strava Data in analytics or advertising | Policy §5.9, §5.10 | Check | Analytics receive page paths only. Keep activity, segment and athlete IDs out of every URL that analytics read. |

### 4.4 Onchain attestations

| # | Requirement | Source | Status | Action |
| --- | --- | --- | --- | --- |
| C1 | No transfer or disclosure of Strava Data to third parties, even public data and even with consent | Policy §5.10, §6.2 | Block | A segment ID and an effort date written to Linea are disclosed to everyone. |
| C2 | No storage of Strava Data or derived data in a Persistent Index | Policy §5.5 | Block | A blockchain is permanent storage. |
| C3 | Delete on request, revocation or account deletion | Policy §2.5, §6.3, §7.4; Agreement 4.4 | Block | An attestation can be revoked in Verax, but the data stays in the chain history. |
| C4 | No combination of Strava Data with other customer data | Policy §5.4 | Check | The attestation links a wallet address to a Strava effort. |
| C5 | No charge to end users for access to Strava API functionality | Policy §5.8 | Block | The portal fee is paid per attestation. Set it to 0, or get a written exception. |
| C6 | No proxy or token sharing | Policy §5.16 | OK | The `sign` function uses the token of the athlete for that athlete only, and stores nothing. |

Options for the attestations, from the least to the most change:

1. Ask Strava for a written position before the submission (Q1). Do not open the feature to new athletes in the meantime.
2. Keep the feature for the owner only (single athlete), and submit the review for the heatmap.
3. Redesign: put no Strava-derived value onchain (for example, a salted commitment with the data kept off-chain). This also needs Strava's agreement, because the commitment is still derived data (§5.5).

### 4.5 Brand

| # | Requirement | Source | Status | Action |
| --- | --- | --- | --- | --- |
| B1 | Official "Connect with Strava" button, 48 px, links to `/oauth/authorize` | Guidelines | Check | Confirm the asset and the 48 px height on mobile. Screenshot 01. |
| B2 | "Powered by Strava" logo, not modified, separate from the app name and less prominent | Guidelines | Check | The footer uses the logo as a CSS mask with the theme color. Confirm that a recolor is not a modification, or use the official orange, black or white file. |
| B3 | "View on Strava" for links to Strava data, bold, underlined or #FC5200 | Guidelines | Gap | OK in the heatmap day panel (screenshot 03). Add the link to each activity and segment in the attestations screens (screenshots 04, 05). |
| B4 | No "Strava" in the app name, no implied endorsement | Guidelines; Agreement 8.1 | OK | Name is Effortprint. Repository name still contains "strava" (internal only). |
| B5 | Do not compete with or replicate Strava | Agreement highlights | Check | A calendar heatmap is not a Strava feature, but Strava has map heatmaps. Describe it as a calendar of effort in the submission. |

### 4.6 Security and operations

| # | Requirement | Source | Status | Action |
| --- | --- | --- | --- | --- |
| S1 | Appropriate security measures | Agreement 11.1(i); Policy §8.1 | OK | CSP, HSTS, OAuth state store with expiry, request size limits, rate limiter (`netlify.toml`, `packages/functions`). |
| S2 | Breach notice to legal@strava.com within 24 hours | Policy §8.3; Agreement 1.2 | OK | [Incident response runbook](strava-incident-runbook.md). |
| S3 | Client secret only on the server | Agreement 1.2 | OK | Only in Netlify function environment. |
| S4 | Cooperate with audits | Agreement 6.2 | OK | No action. |

## 5. Implementation plan

Do the steps in this order. Each step is one pull request.

1. **Decide the attestation scope (owner).** Send Q1 to developers@strava.com. Until written authorization covers the behavior, disable the Strava-derived signing flow in any candidate for public review (server-side, not just hiding the UI). An owner-only mode or a zero portal fee does not resolve third-party disclosure or permanence (C1 to C5).
2. **Privacy policy, terms and contact** (P1 to P7). Complete the existing `/privacy` route and add a consent line next to the Connect buttons.
3. **Deletion and revocation** (D3 to D5, D9, P8). Test the 48-hour expiry against an open tab and verify removal on 401 and 403. Add "Delete my data" with `/oauth/revoke` and a confirmation, and check the granted scope.
4. **Deauthorization webhook** (D8). Netlify function with the challenge response, a `verify_token` from the environment, a 200 answer in less than 2 seconds, and tests. Create the subscription once with `POST /push_subscriptions`.
5. **Brand fixes** (B2, B3). "View on Strava" in the attestations screens; confirm the logo files.
6. **Rate-limit throttle and runbook** (A6, S2).
7. **Review package** (section 6), then submission (section 7).

## 6. Review package

### 6.1 Application details

Confirm the fields on the form itself; the developer site does not list them.

| Field | Value |
| --- | --- |
| Application name | Effortprint |
| Website | https://alainnicolas.fr/effortprint/ |
| Client ID | From the Strava API settings |
| Description | A free web app. It shows a connected athlete a calendar of their own activities, and lets them export it as an image. |
| Scopes | `read,activity:read_all`, with the reason: private activities are part of the calendar of the athlete. |
| Data storage | No server storage of activity data. The browser reuses a snapshot for up to 48 hours after a full sync and removes it on the next read after expiry. No location data. Short-lived OAuth state is stored separately. |
| Deletion | Logout, "Delete my data", revocation webhook. |
| Privacy policy | https://alainnicolas.fr/effortprint/privacy (live, outstanding items in §4.2) |
| Current athletes and expected growth | From the settings page; owner estimate |
| API use | Requests per sync, daily peak from the settings page |

### 6.2 Screenshots

Captured from the production build with fixture data (fictional athlete "Alex", fictional activities and segments). Before the submission, capture them again with the owner account on production, after steps 2, 3 and 5.

| File | Screen |
| --- | --- |
| [01-home-connect-with-strava.png](strava-api-review/01-home-connect-with-strava.png) | Home with the Connect with Strava button and Powered by Strava |
| [02-heatmap.png](strava-api-review/02-heatmap.png) | Heatmap of the connected athlete |
| [03-heatmap-day-view-on-strava.png](strava-api-review/03-heatmap-day-view-on-strava.png) | Day panel with "View on Strava" |
| [04-attestations-activities.png](strava-api-review/04-attestations-activities.png) | Activity list (attestations) |
| [05-attestations-segments.png](strava-api-review/05-attestations-segments.png) | Segment efforts of an activity |
| [06-about-privacy.png](strava-api-review/06-about-privacy.png) | Current privacy text |

Still to capture: the Strava authorization page with the requested scopes, `/privacy`, the "Delete my data" confirmation, a heatmap export image, and the webhook subscription response.

### 6.3 Testing and operations evidence

- CI: lint, type check, unit tests (frontend, functions, contracts), Playwright end-to-end tests on desktop and mobile, including 429 handling and an accessibility check of the heatmap.
- Security: CSP and headers in `netlify.toml`; OAuth state retention in `docs/oauth-state-retention.md`.
- Operations: the runbook of step 6, and the webhook logs of step 4.

### 6.4 Evidence required to sign off the release candidate

Record the tested commit, preview URL and UTC date with each artifact. Keep raw production evidence private; use fixtures or redact athlete IDs, identifiers in URLs, tokens and account details before sharing screenshots.

| Gate | Evidence to collect | Pass condition |
| --- | --- | --- |
| Access and consent | Owner settings plus an authorization screen capture | Capacity, active subscription, callback, read limits and scope match the form; denied or partial consent does not load the heatmap. |
| Visibility | Test with two separate fixture athletes, including a private activity | The second session cannot read the first athlete's cache or see their activities in the UI or analytics. |
| Retention and deletion | Browser storage snapshots before and after logout, token failure, deletion and remote revocation | No stale activity remains accessible after the relevant cleanup flow; record any browser-offline limit explicitly. A webhook acknowledgment alone does not clear a browser cache. |
| Webhook | Redacted subscription receipt, challenge/deauthorization test and delivery timing | Subscription is active; deauthorization is processed; event handling is idempotent and contains no identifying data in logs. |
| Attestations | Preview configuration and a negative integration test | Unless covered by written authorization, the UI and direct signing requests cannot publish Strava-derived attestations in the review candidate. |
| Rate limits | Redacted peak request counts and replay of throttle/429 behavior | Sync backs off without creating a retry storm and stays within the app-specific settings. |
| Privacy and branding | Public policy URL, browser captures of the button, heatmap and activity links, deletion confirmation and export | Text reflects what the deployed candidate actually does. Do not copy planned retention or deletion behavior into the form as a current fact. |

**Current handoff:** the six fixture screenshots in §6.2 are preparation evidence, not proof of production compliance. Attach final screenshots and private API settings after deploying a candidate and closing the gates above. Do not submit while the signing scope, the deletion flow or the policy is unresolved.

## 7. Submission steps

1. Close every **Block** and **Gap** row, or record why it does not apply.
2. Read the sources of section 2 again; record any change.
3. Confirm A1 to A3 on the Strava settings page.
4. Capture the final screenshots (section 6.2).
5. Fill the review form: https://share.hsforms.com/1VXSwPUYqSH6IxK0y51FjHwcnkd8
6. Record the submission date and the answer in #75.

## 8. Questions for Strava

- **Q1.** Can an athlete, by their own action, publish an onchain attestation that contains a Strava segment ID and an effort date? If not, is a salted commitment of these values acceptable? Can the portal charge a network fee?
- **Q2.** Is a heatmap image that the athlete downloads and shares by their own action a disclosure under §5.10?
