import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

function resolveRouterBasename(): string {
  const envBase = import.meta.env.BASE_URL;
  if (envBase && envBase !== './' && envBase !== '/') {
    return envBase.endsWith('/') ? envBase.slice(0, -1) : envBase;
  }

  // Runtime fallback when served from a GitHub Pages project subpath
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    const firstSegment = window.location.pathname.split('/').filter(Boolean)[0];
    if (firstSegment) {
      return `/${firstSegment}`;
    }
  }

  return '/';
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={resolveRouterBasename()}>
    <App />
  </BrowserRouter>
);
