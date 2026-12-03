import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// The first render imports the route modules: on a slow CI runner this exceeds the default 1 s.
configure({ asyncUtilTimeout: 5000 });
