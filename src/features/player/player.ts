import type { PlayerStatus } from '../../shared/types';

declare global {
  interface Window {
    webapis?: {
      avplay?: AvPlay;
    };
  }
}

interface AvPlay {
  open(url: string): void;
  prepareAsync(success: () => void, failure?: () => void): void;
  play(): void;
  pause(): void;
  stop(): void;
  close(): void;
  seekTo(positionMs: number): void;
  getCurrentTime(): number;
  setDisplayRect(x: number, y: number, width: number, height: number): void;
  setDisplayMethod?(method: string): void;
  setListener?(listener: {
    onbufferingstart?: () => void;
    onbufferingcomplete?: () => void;
    onerror?: () => void;
    onevent?: () => void;
  }): void;
}

const AVPLAY_BASE_WIDTH = 1920;

export interface MediaPlayer {
  setListener(listener: (status: PlayerStatus) => void): void;
  open(url: string): void;
  play(): void;
  pause(): void;
  seekBy(deltaMs: number): void;
  seekTo(positionMs: number): void;
  stop(): void;
  currentTimeMs(): number;
}

export function createPlayer(): MediaPlayer {
  return hasAvPlay() ? new AvPlayPlayer() : new HtmlVideoPlayer();
}

export function hasAvPlay(): boolean {
  return Boolean(window.webapis?.avplay);
}

class HtmlVideoPlayer implements MediaPlayer {
  private listener: (status: PlayerStatus) => void = () => {};
  private readonly video: HTMLVideoElement;

  constructor() {
    const existing = document.getElementById('videoFallback');
    if (!(existing instanceof HTMLVideoElement)) throw new Error('videoFallback element is missing');
    this.video = existing;
    this.video.addEventListener('playing', () => this.listener('playing'));
    this.video.addEventListener('pause', () => this.listener('paused'));
    this.video.addEventListener('waiting', () => this.listener('loading'));
    this.video.addEventListener('error', () => this.listener('error'));
  }

  setListener(listener: (status: PlayerStatus) => void): void {
    this.listener = listener;
  }

  open(url: string): void {
    this.listener('loading');
    this.video.pause();
    this.video.style.display = 'block';
    this.video.src = url;
    this.video.load();
    void this.video.play().catch(() => this.listener('paused'));
  }

  play(): void {
    void this.video.play();
  }

  pause(): void {
    this.video.pause();
  }

  seekBy(deltaMs: number): void {
    this.seekTo(Math.max(0, this.currentTimeMs() + deltaMs));
  }

  seekTo(positionMs: number): void {
    this.video.currentTime = positionMs / 1000;
  }

  stop(): void {
    this.video.pause();
    this.video.removeAttribute('src');
    this.video.load();
    this.video.style.display = 'none';
    this.listener('idle');
  }

  currentTimeMs(): number {
    return Math.floor(this.video.currentTime * 1000) || 0;
  }
}

class AvPlayPlayer implements MediaPlayer {
  private listener: (status: PlayerStatus) => void = () => {};

  setListener(listener: (status: PlayerStatus) => void): void {
    this.listener = listener;
  }

  open(url: string): void {
    const avplay = window.webapis?.avplay;
    if (!avplay) return;
    try {
      closeAvPlay();
      setPageTransparency(true);
      this.listener('loading');
      avplay.open(url);
      avplay.setListener?.({
        onbufferingstart: () => this.listener('loading'),
        onbufferingcomplete: () => this.listener('playing'),
        onerror: () => this.listener('error'),
        onevent: () => undefined,
      });
      setAvPlayFullscreenRect(avplay);
      avplay.setDisplayMethod?.('PLAYER_DISPLAY_MODE_LETTER_BOX');
      avplay.prepareAsync(
        () => {
          avplay.play();
          this.listener('playing');
        },
        () => this.listener('error'),
      );
    } catch (error) {
      console.error('[FishPlayer] AVPlay open failed', error);
      this.listener('error');
    }
  }

  play(): void {
    runAvPlay('play');
    this.listener('playing');
  }

  pause(): void {
    runAvPlay('pause');
    this.listener('paused');
  }

  seekBy(deltaMs: number): void {
    this.seekTo(Math.max(0, this.currentTimeMs() + deltaMs));
  }

  seekTo(positionMs: number): void {
    try {
      window.webapis?.avplay?.seekTo(positionMs);
    } catch (error) {
      console.warn('[FishPlayer] AVPlay seek failed', error);
    }
  }

  stop(): void {
    closeAvPlay();
    setPageTransparency(false);
    this.listener('idle');
  }

  currentTimeMs(): number {
    try {
      return Number(window.webapis?.avplay?.getCurrentTime() ?? 0) || 0;
    } catch {
      return 0;
    }
  }
}

function setAvPlayFullscreenRect(avplay: AvPlay): void {
  const viewportWidth = Math.max(1, document.documentElement.clientWidth || window.innerWidth);
  const viewportHeight = Math.max(1, document.documentElement.clientHeight || window.innerHeight);
  const ratio = AVPLAY_BASE_WIDTH / viewportWidth;
  avplay.setDisplayRect(0, 0, AVPLAY_BASE_WIDTH, Math.round(viewportHeight * ratio));
}

function runAvPlay(method: 'play' | 'pause' | 'stop'): void {
  try {
    window.webapis?.avplay?.[method]();
  } catch (error) {
    console.warn(`[FishPlayer] AVPlay ${method} failed`, error);
  }
}

function closeAvPlay(): void {
  try {
    window.webapis?.avplay?.close();
  } catch {
    // AVPlay throws if it is not open.
  }
}

function setPageTransparency(enabled: boolean): void {
  document.documentElement.classList.toggle('native-player', enabled);
  document.body.classList.toggle('native-player', enabled);
}
