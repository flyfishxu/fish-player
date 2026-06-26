import type { MediaDetail, MediaItem, PlaybackMode } from './types';

export function normalizeServerUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return trimmed.includes('://') ? trimmed : `http://${trimmed}`;
}

export function normalizedServerUrls(urls: string[]): string[] {
  return Array.from(
    new Set(
      urls
        .map(normalizeServerUrl)
        .filter((url) => url.startsWith('http://') || url.startsWith('https://')),
    ),
  );
}

export function folderLabel(item: MediaItem): string {
  return item.folder || 'Library Root';
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function oneDecimal(value: number): string {
  return (Math.round(value * 10) / 10).toFixed(1);
}

export function playbackUrlFor(detail: MediaDetail, mode: PlaybackMode, audioTrackId: string | null): string {
  const baseUrl = mode === 'direct' ? detail.directStreamUrl : detail.transcodeStreamUrl;
  if (mode === 'direct' || !audioTrackId) return baseUrl;
  return withQueryParameter(baseUrl, 'AudioStreamIndex', audioTrackId);
}

export function withQueryParameter(url: string, name: string, value: string): string {
  const encoded = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
  const matcher = new RegExp(`([?&])${escapeRegExp(name)}=[^&]*`);
  if (matcher.test(url)) {
    return url.replace(matcher, (_match, prefix: string) => `${prefix}${encoded}`);
  }
  return `${url}${url.includes('?') ? '&' : '?'}${encoded}`;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function fileName(path: string): string {
  const normalized = path.replaceAll('\\', '/');
  return normalized.split('/').filter(Boolean).pop() ?? '';
}

export function folderName(path: string): string {
  const normalized = path.replaceAll('\\', '/');
  const parts = normalized.split('/').filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 2] : '';
}

export function deviceId(): string {
  const key = 'fishplayer-tizen-device-id';
  let value = localStorage.getItem(key);
  if (!value) {
    value = `fishplayer-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
    localStorage.setItem(key, value);
  }
  return value;
}

export function gridColumnsForWidth(width: number): number {
  if (width >= 3000) return 10;
  if (width >= 2200) return 8;
  if (width >= 1700) return 6;
  if (width >= 1200) return 5;
  return 4;
}

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
