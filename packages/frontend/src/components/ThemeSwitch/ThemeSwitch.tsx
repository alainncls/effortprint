import type React from 'react';
import { useSyncExternalStore } from 'react';
import { onThemeChange, readThemeMode, setThemeMode, type ThemeMode } from '@/utils/theme';
import styles from './ThemeSwitch.module.css';

// The prerendered HTML shows the system theme: hydration starts from it, then reads the saved one.
const serverMode = (): ThemeMode => 'system';

export default function ThemeSwitch(): React.JSX.Element {
  const mode = useSyncExternalStore(onThemeChange, readThemeMode, serverMode);

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    setThemeMode(event.target.value as ThemeMode);
  };

  return (
    <select className={styles.select} value={mode} onChange={handleChange} aria-label="Theme">
      <option value="system">System theme</option>
      <option value="light">Light theme</option>
      <option value="dark">Dark theme</option>
    </select>
  );
}
