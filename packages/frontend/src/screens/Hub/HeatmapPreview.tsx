import type React from 'react';
import styles from './Hub.module.css';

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

export default function HeatmapPreview(): React.JSX.Element {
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
