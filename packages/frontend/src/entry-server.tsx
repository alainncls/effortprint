import React from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { MetadataCollector, type PageMetadata } from '@/hooks/usePageMetadata';

export const BASENAME = '/effortprint';
export const PRERENDERED_ROUTES = ['/', '/heatmap', '/attestations', '/about', '/privacy'];
export { applyPageMetadata } from '@/hooks/usePageMetadata';

// The page that a first visit shows: no Strava session, no wallet.
export async function render(route: string): Promise<{ html: string; metadata: PageMetadata }> {
  let metadata = undefined as PageMetadata | undefined;
  const { prelude } = await prerender(
    <React.StrictMode>
      <MetadataCollector value={(page) => (metadata = page)}>
        <StaticRouter basename={BASENAME} location={`${BASENAME}${route}`}>
          <App />
        </StaticRouter>
      </MetadataCollector>
    </React.StrictMode>,
  );
  const html = await new Response(prelude).text();
  if (!metadata) throw new Error(`${route} sets no page metadata`);
  return { html, metadata };
}
