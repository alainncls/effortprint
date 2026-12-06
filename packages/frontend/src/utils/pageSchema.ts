import { SITE_URL } from '@/hooks/usePageMetadata';

const website = { '@id': 'https://alainnicolas.fr/#website' };
const person = { '@id': 'https://alainnicolas.fr/fr/#person' };
const app = {
  '@type': 'WebApplication',
  '@id': `${SITE_URL}/#app`,
  name: 'Effortprint',
  url: `${SITE_URL}/`,
  applicationCategory: 'SportsApplication',
  operatingSystem: 'Web',
  creator: {
    ...person,
    '@type': 'Person',
    name: 'Alain Nicolas',
    alternateName: 'alain.linea.eth',
  },
  author: person,
  isPartOf: website,
  featureList: ['Strava activity heatmap', 'Strava segment attestations on Linea'],
  image: `${SITE_URL}/social.png`,
  screenshot: `${SITE_URL}/social.png`,
  isAccessibleForFree: true,
  sameAs: ['https://github.com/alainncls/effortprint'],
};

export const homeSchema = { '@context': 'https://schema.org', ...app };

export function toolSchema(
  path: string,
  name: string,
  type = 'WebPage',
  extra: Record<string, unknown>[] = [],
): Record<string, unknown> {
  const url = `${SITE_URL}${path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        name,
        url,
        about: { '@id': app['@id'] },
        isPartOf: website,
        dateModified: '2026-12-06',
      },
      { ...app },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Effortprint', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
      ...extra,
    ],
  };
}
