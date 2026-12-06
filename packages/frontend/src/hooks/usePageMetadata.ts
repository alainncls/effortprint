import { createContext, useContext, useEffect } from 'react';

const SITE_URL = 'https://alainnicolas.fr/effortprint';
const DEFAULT_IMAGE = `${SITE_URL}/social.png`;

export interface PageMetadata {
  title: string;
  description: string;
  path: string;
  robots?: string | undefined;
  type?: string | undefined;
  schema?: Record<string, unknown> | undefined;
}

function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function upsertMeta(
  document: Document,
  attribute: 'name' | 'property',
  key: string,
  content: string,
): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.content = content;
}

function upsertCanonical(document: Document, url: string): void {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.appendChild(element);
  }

  element.href = url;
}

function upsertJsonLd(document: Document, schema?: Record<string, unknown>): void {
  const id = 'page-json-ld';
  let element = document.getElementById(id) as HTMLScriptElement | null;

  if (!schema) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('script');
    element.id = id;
    element.type = 'application/ld+json';
    document.head.appendChild(element);
  }

  element.textContent = JSON.stringify(schema);
}

// The prerender applies the same metadata to the built HTML of each route.
export function applyPageMetadata(
  document: Document,
  { title, description, path, robots = 'index,follow', type = 'website', schema }: PageMetadata,
): void {
  const url = absoluteUrl(path);

  document.title = title;
  upsertCanonical(document, url);
  upsertMeta(document, 'name', 'description', description);
  upsertMeta(document, 'name', 'robots', robots);
  upsertMeta(document, 'property', 'og:title', title);
  upsertMeta(document, 'property', 'og:description', description);
  upsertMeta(document, 'property', 'og:type', type);
  upsertMeta(document, 'property', 'og:url', url);
  upsertMeta(document, 'property', 'og:image', DEFAULT_IMAGE);
  upsertMeta(document, 'property', 'og:site_name', 'Effortprint');
  upsertMeta(document, 'property', 'og:locale', 'en_US');
  upsertMeta(document, 'property', 'og:image:alt', 'Effortprint with an example activity heatmap');
  upsertMeta(document, 'property', 'og:image:width', '1200');
  upsertMeta(document, 'property', 'og:image:height', '630');
  upsertMeta(document, 'name', 'twitter:card', 'summary_large_image');
  upsertMeta(document, 'name', 'twitter:title', title);
  upsertMeta(document, 'name', 'twitter:description', description);
  upsertMeta(document, 'name', 'twitter:image', DEFAULT_IMAGE);
  upsertJsonLd(document, schema);
}

// The server render runs no effect: it collects the metadata through this context.
export const MetadataCollector = createContext<((metadata: PageMetadata) => void) | undefined>(
  undefined,
);

export function usePageMetadata(metadata: PageMetadata): void {
  useContext(MetadataCollector)?.(metadata);
  const { title, description, path, robots, type, schema } = metadata;

  useEffect(() => {
    applyPageMetadata(document, { title, description, path, robots, type, schema });
  }, [description, path, robots, schema, title, type]);
}

export { SITE_URL };
