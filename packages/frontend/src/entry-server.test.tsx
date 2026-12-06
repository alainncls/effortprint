// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from './entry-server';

const pages = {
  '/': 'Your efforts, in print',
  '/heatmap': 'Activity heatmap',
  '/attestations': 'Prove your Strava segments onchain',
  '/privacy': 'Privacy and your data',
  '/about': 'About Effortprint',
};

describe('prerender', () => {
  it('links the About call to action to the canonical home via the document base', async () => {
    const { html } = await render('/about');

    expect(html).toMatch(/<a href="\.\/"[^>]*>Get started<\/a>/);
    expect(html).not.toContain('href="/effortprint"');
  });

  it.each(Object.entries(pages))(
    'renders %s without a browser and without a loader',
    async (route, heading) => {
      const { html, metadata } = await render(route);

      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      expect(html.replaceAll('<!-- -->', '')).toContain(`>${heading}</h1>`);
      for (const link of [
        '/effortprint/heatmap',
        '/effortprint/attestations',
        '/effortprint/about',
      ]) {
        expect(html).toContain(`href="${link}"`);
      }
      expect(html).not.toMatch(/Loading|<script/);
      expect(metadata.path).toBe(route);
    },
  );
});
