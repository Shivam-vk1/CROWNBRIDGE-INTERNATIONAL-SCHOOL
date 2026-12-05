import type React from 'react';
import { getAssetUrl } from '../data/schoolData';

const INTERNAL_ROUTES = new Set([
  '/',
  '/about',
  '/academics',
  '/classes',
  '/facilities',
  '/transport',
  '/gallery',
  '/campus-life',
  '/notices',
  '/downloads',
  '/learning-resources',
  '/admissions',
  '/contact',
  '/admin',
]);

/**
 * Resolves internal SPA paths or legacy hash links (e.g. "#admissions" or "/downloads")
 * into a canonical React Router path, or returns null if the URL is external or an asset.
 */
export function resolveInternalRoute(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed === '#') return null;

  if (trimmed.startsWith('#')) {
    const candidate = `/${trimmed.slice(1).toLowerCase()}`;
    return INTERNAL_ROUTES.has(candidate) ? candidate : null;
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    const clean = trimmed.split('?')[0].split('#')[0].toLowerCase();
    return INTERNAL_ROUTES.has(clean) ? clean : null;
  }

  return null;
}

/**
 * Safely validates and resolves asset paths, PDF data URLs, and external links.
 * Rewrites legacy "/assets/..." or "./assets/..." paths through Vite's BASE_URL so
 * GitHub Pages project subpaths (e.g. /CROWNBRIDGE-INTERNATIONAL-SCHOOL/) never 404.
 */
export function resolveSafeUrl(
  rawUrl?: string,
  fallback = '#',
  options?: { allowDataPdf?: boolean; allowDataImage?: boolean }
): string {
  if (!rawUrl) return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed === '#') return fallback;

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) {
    return fallback;
  }

  if (lower.startsWith('data:')) {
    if (options?.allowDataPdf && lower.startsWith('data:application/pdf;base64,')) {
      return trimmed;
    }
    if (options?.allowDataImage && /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(trimmed)) {
      return trimmed;
    }
    return fallback;
  }

  // Rewrite root-relative or dot-relative asset paths to respect Vite BASE_URL
  if (trimmed.startsWith('/assets/')) {
    return getAssetUrl(trimmed.slice(1));
  }
  if (trimmed.startsWith('./assets/')) {
    return getAssetUrl(trimmed.slice(2));
  }
  if (trimmed.startsWith('assets/')) {
    return getAssetUrl(trimmed);
  }

  // Also rewrite if already prefixed with the repo subpath or another safe relative path
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  ) {
    return trimmed;
  }

  return fallback;
}

/**
 * Returns true if the URL points to an external HTTP(S) origin.
 */
export function isExternalHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

/**
 * Formats a phone number into a clean tel: href without whitespace.
 */
export function formatTelHref(phone?: string, fallback = '+919436027109'): string {
  const cleaned = (phone || '').replace(/[^0-9+]/g, '');
  return `tel:${cleaned || fallback}`;
}

/**
 * Prevents infinite onError loops on <img> elements when applying a fallback asset.
 */
export function applyImageFallbackOnce(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallbackSrc: string
) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = fallbackSrc;
}
