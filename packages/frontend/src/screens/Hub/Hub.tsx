import React from 'react';
import { Link } from 'react-router-dom';
import StravaLoginButton from '@/components/StravaLoginButton/StravaLoginButton';
import { buttonClassName } from '@/components/Button/buttonClassName';
import { useStravaAuth } from '@/hooks/useStravaAuth';
import { SITE_URL, usePageMetadata } from '@/hooks/usePageMetadata';
import { BRAND } from '@/utils/constants';
import styles from './Hub.module.css';

const DESCRIPTION =
  'Effortprint turns your Strava activities into a yearly activity heatmap, and your completed Strava segments into onchain attestations on Linea.';

const WEEKS = 26;
// Example data: a fixed pseudo-random pattern, busier on weekends, with a rest week each month.
const PREVIEW = Array.from({ length: WEEKS * 7 }, (_, i) => {
  const week = Math.floor(i / 7);
  const weekend = i % 7 >= 5;
  const random = Math.abs(Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1;
  if (week % 5 === 4 && !weekend) return random < 0.85 ? 0 : 1;
  if (random < (weekend ? 0.15 : 0.45)) return 0;
  return Math.min(5, 1 + Math.floor(random * 4) + (weekend ? 1 : 0));
});

function HeatmapPreview(): React.JSX.Element {
  const step = 14;
  return (
    <figure className={styles.preview}>
      <svg
        viewBox={`0 0 ${String(WEEKS * step)} ${String(7 * step)}`}
        className={styles.previewGrid}
        aria-hidden="true"
      >
        {PREVIEW.map((level, i) => (
          <rect
            key={i}
            x={Math.floor(i / 7) * step}
            y={(i % 7) * step}
            width={step - 3}
            height={step - 3}
            rx={2}
            className={level ? styles.cell : styles.emptyCell}
            fillOpacity={level ? 0.2 + level * 0.16 : undefined}
          />
        ))}
      </svg>
      <figcaption className={styles.caption}>
        Example: six months of training, one cell for each day. Stronger colors are longer days.
      </figcaption>
    </figure>
  );
}

export default function Hub(): React.JSX.Element {
  usePageMetadata({
    title: `${BRAND} | Strava activity heatmap and segment attestations`,
    description: DESCRIPTION,
    path: '/',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: BRAND,
      url: `${SITE_URL}/`,
      applicationCategory: 'SportsApplication',
      operatingSystem: 'Web',
      description: DESCRIPTION,
      creator: { '@type': 'Person', name: 'alain.linea.eth', url: 'https://alainnicolas.com' },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  });
  const { isAuthenticated } = useStravaAuth();

  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>For runners, riders and everyone on Strava</p>
          <h1 className={styles.title}>Your efforts, in print</h1>
          <p className={styles.lead}>
            See a full year of training on one page. Then, if you want, turn a segment you completed
            into a public record that other apps can check.
          </p>
          <div className={styles.actions}>
            {isAuthenticated ? (
              <Link to="/heatmap" className={buttonClassName('primary')}>
                Open your heatmap
              </Link>
            ) : (
              <StravaLoginButton />
            )}
            <a href="#how" className={styles.secondary}>
              How it works
            </a>
          </div>
          <p className={styles.note}>
            Free. Read-only access to Strava. You can revoke it at any time.
          </p>
        </div>
        <HeatmapPreview />
      </section>

      <section aria-labelledby="tools" className={styles.section}>
        <h2 id="tools" className={styles.sectionTitle}>
          Two tools
        </h2>
        <ul className={styles.tools}>
          <li>
            <Link to="/heatmap" className={styles.card}>
              <h3>Activity heatmap</h3>
              <p>
                One colored cell for each day of each year. Filter by sport, color by distance or
                time, and export a PNG or SVG image to share.
              </p>
              <p className={styles.meta}>For: anyone who wants to see their consistency.</p>
            </Link>
          </li>
          <li>
            <Link to="/attestations" className={styles.card}>
              <h3>Segment Attestations</h3>
              <p>
                Turn a segment you completed into a Verax attestation on Linea. Anyone can verify it
                without access to your Strava account.
              </p>
              <p className={styles.meta}>
                For: challenges, events and apps that reward real efforts. Needs a wallet.
              </p>
            </Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="how" className={styles.section}>
        <h2 id="how" className={styles.sectionTitle}>
          How it works
        </h2>
        <ol className={styles.steps}>
          <li>
            <h3>Connect with Strava</h3>
            <p>
              {BRAND} asks for read access to your profile and activities. It never changes your
              Strava data.
            </p>
          </li>
          <li>
            <h3>See your year</h3>
            <p>
              Your browser downloads your activities and draws the heatmap. No server keeps a copy.
            </p>
          </li>
          <li>
            <h3>Attest a segment (optional)</h3>
            <p>
              A server function checks the effort on Strava. You sign the transaction with your
              wallet and pay the Linea network fee and a small portal fee.
            </p>
          </li>
        </ol>
      </section>

      <section aria-labelledby="data" className={styles.section}>
        <h2 id="data" className={styles.sectionTitle}>
          What happens to your data
        </h2>
        <ul className={styles.facts}>
          <li>
            Heatmap data stays in this browser. It is deleted after 7 days, or when you log out.
          </li>
          <li>
            An attestation is public and permanent on Linea. It contains your wallet address, the
            segment ID and the completion date. Anyone can see where that segment is. It contains no
            activity name and no route.
          </li>
          <li>
            {BRAND} is not a Strava product. Read the{' '}
            <Link to="/about#privacy">privacy details</Link>.
          </li>
        </ul>
      </section>
    </main>
  );
}
