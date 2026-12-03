import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { STORAGE_KEYS } from '@/utils/constants';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

function hasStravaSession(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN) !== null;
  } catch {
    return false;
  }
}

const app = (
  <React.StrictMode>
    <BrowserRouter
      basename={window.location.pathname.startsWith('/effortprint/') ? '/effortprint' : '/'}
    >
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// The build prerenders each public route for a signed-out visitor under /effortprint/.
if (rootElement.dataset.route === window.location.pathname && !hasStravaSession()) {
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  ReactDOM.createRoot(rootElement).render(app);
}
