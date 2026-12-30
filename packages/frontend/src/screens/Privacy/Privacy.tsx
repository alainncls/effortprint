import type React from 'react';
import { SITE_URL, usePageMetadata } from '@/hooks/usePageMetadata';
import { BRAND } from '@/utils/constants';
import styles from '@/screens/About/About.module.css';

const title = 'Privacy and your data | Effortprint';
const description =
  'What Effortprint reads from Strava, what stays in your browser, and what becomes public on Linea.';

export default function Privacy(): React.JSX.Element {
  usePageMetadata({
    title,
    description,
    path: '/privacy',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: `${SITE_URL}/privacy`,
    },
  });

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Privacy and your data</h1>
      <p>
        Last updated <time dateTime="2026-12-30">December 30, 2026</time>
      </p>
      <section className={styles.section}>
        <h2>Strava data</h2>
        <ul className={styles.list}>
          <li>
            {BRAND} reads your Strava profile and your activities (scope{' '}
            <code>read,activity:read_all</code>). It does not change your Strava data.
          </li>
          <li>
            The heatmap reuses activities stored in this browser for up to 48 hours after a full
            sync. It clears an expired cache the next time it checks the cache. No server stores
            those activities. Your access token stays in this browser tab for about 6 hours.
          </li>
          <li>
            For an attestation, the signing function reads the activity on Strava with your access
            token and stores no activity data. The attestation (your wallet address, the segment ID
            and the completion date) is public on Linea.
          </li>
          <li>
            To delete the local data, log out. To remove the access, revoke this application in{' '}
            <a
              href="https://www.strava.com/settings/apps"
              target="_blank"
              rel="noopener noreferrer"
            >
              My Apps of the Strava settings
            </a>
            .
          </li>
        </ul>
      </section>

      <p>
        Signing out or revoking Strava access does not erase attestations already published on
        Linea.
      </p>
    </main>
  );
}
