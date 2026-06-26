import type { PlayerOptionRow, RemoteKey } from '../shared/types';

export function textFieldValue(event: InputEvent): string {
  return (event.currentTarget as HTMLInputElement & { value?: string }).value ?? '';
}

export function isDirectionKey(key: RemoteKey): key is 'up' | 'down' | 'left' | 'right' {
  return key === 'up' || key === 'down' || key === 'left' || key === 'right';
}

export function parseIntId(id: string, prefix: string, fallback: number): number {
  const value = Number(id.slice(prefix.length));
  return Number.isFinite(value) ? value : fallback;
}

export function playerRowFromFocusId(id: string): PlayerOptionRow | null {
  if (id === 'player-progress') return 'progress';
  if (id === 'player-playPause') return 'playPause';
  if (id === 'player-subtitle') return 'subtitle';
  if (id === 'player-audio') return 'audio';
  if (id === 'player-playback') return 'playback';
  return null;
}
