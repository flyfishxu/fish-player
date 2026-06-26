import type {
  ClientPage,
  EmbyAuthSession,
  HealthResponse,
  ImageSubtitleCue,
  MediaDetail,
  MediaItem,
  SubtitleCue,
  SubtitleTrack,
} from '../shared/types';

export interface FishPlayerApi {
  fetchServerInfo(baseUrl: string): Promise<HealthResponse>;
  authenticate(baseUrl: string, username: string, password: string): Promise<EmbyAuthSession>;
  fetchLibrary(session: EmbyAuthSession): Promise<MediaItem[]>;
  fetchMedia(session: EmbyAuthSession, id: string): Promise<MediaDetail>;
  fetchSubtitles(session: EmbyAuthSession, id: string): Promise<SubtitleTrack[]>;
  fetchSubtitleCues(session: EmbyAuthSession, id: string, subtitle: SubtitleTrack): Promise<SubtitleCue[]>;
  fetchImageSubtitleCues(session: EmbyAuthSession, id: string, subtitle: SubtitleTrack, minStartMs?: number, maxEndMs?: number): Promise<ImageSubtitleCue[]>;
}

export const DEFAULT_EMBY_USERNAME = 'flyfishxu';

export const navItems: Array<{ label: ClientPage; icon: 'home' | 'folder' | 'settings' }> = [
  { label: 'Library', icon: 'home' },
  { label: 'Folders', icon: 'folder' },
  { label: 'Settings', icon: 'settings' },
];
