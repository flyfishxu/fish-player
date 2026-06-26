import type { RemoteKey } from '../shared/types';

declare global {
  interface Window {
    tizen?: {
      tvinputdevice?: {
        registerKey(key: string): void;
      };
    };
  }
}

export function registerRemoteKeys(onKey: (key: RemoteKey) => void): () => void {
  registerTizenMediaKeys();
  const listener = (event: KeyboardEvent) => {
    const key = toRemoteKey(event);
    if (!key) return;
    event.preventDefault();
    onKey(key);
  };
  document.addEventListener('keydown', listener);
  return () => document.removeEventListener('keydown', listener);
}

function registerTizenMediaKeys(): void {
  const input = window.tizen?.tvinputdevice;
  if (!input) return;
  ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaFastForward', 'MediaRewind'].forEach((key) => {
    try {
      input.registerKey(key);
    } catch {
      // Some firmware versions throw when a key is already registered.
    }
  });
}

function toRemoteKey(event: KeyboardEvent): RemoteKey | null {
  if (event.key === 'ArrowUp') return 'up';
  if (event.key === 'ArrowDown') return 'down';
  if (event.key === 'ArrowLeft') return 'left';
  if (event.key === 'ArrowRight') return 'right';
  if (event.key === 'Enter') return 'enter';
  if (event.key === 'Backspace' || event.key === 'Escape' || event.key === 'BrowserBack') return 'back';
  if (event.key === 'MediaPlayPause') return 'playPause';
  if (event.key === 'MediaPlay') return 'play';
  if (event.key === 'MediaPause') return 'pause';
  if (event.key === 'MediaFastForward') return 'fastForward';
  if (event.key === 'MediaRewind') return 'rewind';

  const code = event.keyCode;
  if (code === 38) return 'up';
  if (code === 40) return 'down';
  if (code === 37) return 'left';
  if (code === 39) return 'right';
  if (code === 13) return 'enter';
  if (code === 10009 || code === 461 || code === 8 || code === 27) return 'back';
  if (code === 10252) return 'playPause';
  if (code === 415) return 'play';
  if (code === 19) return 'pause';
  if (code === 417) return 'fastForward';
  if (code === 412) return 'rewind';
  return null;
}
