import type { EmbyAuthSession } from '../shared/types';
import { normalizedServerUrls, normalizeServerUrl } from '../shared/utils';

const serverUrlKey = 'fishplayer.serverUrl';
const serverUrlsKey = 'fishplayer.serverUrls';
const authSessionsKey = 'fishplayer.authSessions';

const legacyServerUrlKey = 'FishPlayer.serverUrl';
const legacyServerUrlsKey = 'FishPlayer.serverUrls';
const legacyAuthSessionsKey = 'FishPlayer.authSessions';

export function loadServerUrl(): string | null {
  return localStorage.getItem(serverUrlKey) ?? localStorage.getItem(legacyServerUrlKey);
}

export function saveServerUrl(url: string): void {
  localStorage.setItem(serverUrlKey, normalizeServerUrl(url));
}

export function loadServerUrls(): string[] {
  const encoded = localStorage.getItem(serverUrlsKey) ?? localStorage.getItem(legacyServerUrlsKey);
  if (!encoded) return loadServerUrl() ? [loadServerUrl() as string] : [];
  try {
    return normalizedServerUrls(JSON.parse(encoded) as string[]);
  } catch {
    return [];
  }
}

export function saveServerUrls(urls: string[]): void {
  localStorage.setItem(serverUrlsKey, JSON.stringify(normalizedServerUrls(urls)));
}

export function loadAuthSession(baseUrl: string): EmbyAuthSession | null {
  return loadAuthSessions()[normalizeServerUrl(baseUrl)] ?? null;
}

export function saveAuthSession(session: EmbyAuthSession): void {
  const sessions = loadAuthSessions();
  sessions[normalizeServerUrl(session.serverUrl)] = session;
  localStorage.setItem(authSessionsKey, JSON.stringify(sessions));
}

export function removeAuthSession(baseUrl: string): void {
  const sessions = loadAuthSessions();
  delete sessions[normalizeServerUrl(baseUrl)];
  localStorage.setItem(authSessionsKey, JSON.stringify(sessions));
}

function loadAuthSessions(): Record<string, EmbyAuthSession> {
  const encoded = localStorage.getItem(authSessionsKey) ?? localStorage.getItem(legacyAuthSessionsKey);
  if (!encoded) return {};
  try {
    return JSON.parse(encoded) as Record<string, EmbyAuthSession>;
  } catch {
    return {};
  }
}
