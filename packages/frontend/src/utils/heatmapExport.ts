export interface ExportOptions {
  dark: boolean;
  hideFuture: boolean;
  newestFirst: boolean;
  fromYear: number;
  toYear: number;
  // Shades for levels 1 to 5; the page shades stay when absent.
  colors?: readonly string[];
  // Border, name, URL and author credit. The padding stays when it is off.
  framed?: boolean;
}

import { SITE_URL } from '@/hooks/usePageMetadata';
import { BRAND } from '@/utils/constants';
import { EMPTY_CELL } from '@/utils/heatmapPalettes';

const SVG_NS = 'http://www.w3.org/2000/svg';
const GAP = 16;
const PADDING = 12;
const FRAME_PADDING = 24;
const CREDIT_HEIGHT = 44;
// Space for the credit lines below the narrowest grid.
const CREDIT_MIN_WIDTH = 280;
const CREDIT = `${SITE_URL.replace(/^https:\/\//, '')} · by alain.linea.eth`;
const FONT_STACK = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function buildExportSvg(years: SVGSVGElement[], options: ExportOptions): string {
  const yearOf = (svg: SVGSVGElement): number => Number(svg.getAttribute('data-year'));
  const selected = years
    .filter((svg) => yearOf(svg) >= options.fromYear && yearOf(svg) <= options.toYear)
    .sort((a, b) => (options.newestFirst ? yearOf(b) - yearOf(a) : yearOf(a) - yearOf(b)));

  const root = document.createElementNS(SVG_NS, 'svg');
  const background = document.createElementNS(SVG_NS, 'rect');
  root.append(background);

  const framed = options.framed ?? true;
  const pad = framed ? FRAME_PADDING : PADDING;
  const text = options.dark ? '#e6e6e6' : '#1f2328';
  let width = 0;
  let y = pad;
  for (const svg of selected) {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll('title, desc').forEach((el) => {
      el.remove();
    });
    [clone, ...clone.querySelectorAll('[aria-label]')].forEach((el) => {
      el.removeAttribute('aria-label');
    });
    if (options.hideFuture)
      clone.querySelectorAll('rect[data-future]').forEach((el) => {
        el.remove();
      });
    clone.querySelectorAll('rect[data-level="0"]').forEach((el) => {
      el.setAttribute('fill', EMPTY_CELL[options.dark ? 'dark' : 'light']);
    });
    const colors = options.colors;
    if (colors)
      clone.querySelectorAll<SVGRectElement>('rect[data-level]').forEach((el) => {
        const level = Number(el.dataset.level);
        if (level > 0) el.setAttribute('fill', colors[level - 1] ?? '');
      });
    // Page CSS and currentColor do not resolve in a standalone image.
    clone.querySelectorAll('text, tspan').forEach((el) => {
      el.setAttribute('fill', text);
    });
    clone.setAttribute('x', String(pad));
    clone.setAttribute('y', String(y));
    root.append(clone);
    width = Math.max(width, Number(svg.getAttribute('width')));
    y += Number(svg.getAttribute('height')) + GAP;
  }
  let height = Math.max(pad, y - GAP) + pad;

  if (framed) {
    width = Math.max(width, CREDIT_MIN_WIDTH);
    const name = document.createElementNS(SVG_NS, 'text');
    name.setAttribute('x', String(pad));
    name.setAttribute('y', String(height + 4));
    name.setAttribute('font-size', '13');
    name.setAttribute('font-weight', '600');
    name.setAttribute('fill', text);
    name.textContent = BRAND;
    const line = document.createElementNS(SVG_NS, 'text');
    line.setAttribute('x', String(pad));
    line.setAttribute('y', String(height + 20));
    line.setAttribute('font-size', '10');
    line.setAttribute('opacity', '0.7');
    line.setAttribute('fill', text);
    line.textContent = CREDIT;
    root.append(name, line);
    height += CREDIT_HEIGHT;
  }
  width += 2 * pad;

  root.setAttribute('width', String(width));
  root.setAttribute('height', String(height));
  root.setAttribute('viewBox', `0 0 ${String(width)} ${String(height)}`);
  root.setAttribute('font-family', FONT_STACK);
  background.setAttribute('width', '100%');
  background.setAttribute('height', '100%');
  background.setAttribute('fill', options.dark ? '#121212' : '#ffffff');
  if (framed) {
    const border = document.createElementNS(SVG_NS, 'rect');
    border.setAttribute('x', '0.5');
    border.setAttribute('y', '0.5');
    border.setAttribute('width', String(width - 1));
    border.setAttribute('height', String(height - 1));
    border.setAttribute('rx', '8');
    border.setAttribute('fill', 'none');
    border.setAttribute('stroke', options.dark ? '#2e2e33' : '#d8d8de');
    root.append(border);
  }

  return new XMLSerializer().serializeToString(root);
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Safari can cancel the download when the URL is revoked at once.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export function downloadSvg(svg: string, fileName: string): void {
  downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), fileName);
}

export async function downloadPng(svg: string, fileName: string): Promise<void> {
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => {
      resolve();
    };
    image.onerror = () => {
      reject(new Error('Could not load the heatmap image'));
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth * 2;
  canvas.height = image.naturalHeight * 2;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is not available');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
  if (!blob) throw new Error('Could not encode the heatmap PNG');
  downloadBlob(blob, fileName);
}
