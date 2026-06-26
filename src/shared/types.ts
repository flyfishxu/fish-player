export const FISHPLAYER_DEFAULT_PORT = 8096;
export const FISHPLAYER_API_VERSION = '0.1';

export interface HealthResponse {
  name: string;
  version: string;
}

export interface EmbyAuthSession {
  serverUrl: string;
  userId: string;
  userName: string;
  accessToken: string;
}

export interface EmbySystemInfo {
  ServerName?: string;
  Version?: string;
  Id?: string | number;
}

export interface EmbyAuthenticationResult {
  User?: EmbyUser;
  AccessToken?: string;
}

export interface EmbyUser {
  Id?: string | number;
  Name?: string;
}

export interface EmbyItemsResponse {
  Items?: EmbyItem[];
  TotalRecordCount?: number;
}

export interface EmbyPlaybackInfo {
  MediaSources?: EmbyMediaSource[];
}

export interface EmbyItem {
  Id?: string | number;
  Name?: string;
  Type?: string;
  Path?: string;
  OriginalTitle?: string;
  Overview?: string;
  Taglines?: string[];
  ProductionYear?: number;
  PremiereDate?: string;
  RunTimeTicks?: number;
  CommunityRating?: number;
  Genres?: string[];
  Studios?: EmbyNameIdPair[];
  People?: EmbyPerson[];
  ImageTags?: Record<string, string>;
  BackdropImageTags?: string[];
  MediaStreams?: EmbyMediaStream[];
  MediaSources?: EmbyMediaSource[];
}

export interface EmbyNameIdPair {
  Name?: string;
  Id?: string | number;
}

export interface EmbyPerson {
  Name?: string;
  Id?: string | number;
  Role?: string;
  Type?: string;
}

export interface EmbyMediaSource {
  Id?: string | number;
  Path?: string;
  Size?: number;
  RunTimeTicks?: number;
  MediaStreams?: EmbyMediaStream[];
}

export interface EmbyMediaStream {
  Index?: number;
  Type?: string;
  Codec?: string;
  Language?: string;
  DisplayTitle?: string;
  Title?: string;
  Width?: number;
  Height?: number;
  VideoRange?: string;
  VideoRangeType?: string;
  IsExternal?: boolean;
  IsTextSubtitleStream?: boolean;
  DeliveryUrl?: string;
  DeliveryMethod?: string;
}

export interface MediaItem {
  id: string;
  title: string;
  fileName: string;
  folder: string;
  metadata: MediaMetadata;
  sizeBytes: number;
  durationMs: number | null;
  videoTag: string | null;
  audioTag: string | null;
  hdr: boolean;
  atmos: boolean;
  hasSubtitles: boolean;
}

export interface MediaDetail {
  item: MediaItem;
  streamUrl: string;
  subtitlesUrl: string;
  directStreamUrl: string;
  transcodeStreamUrl: string;
  audioTracks: AudioTrack[];
  subtitleTracks: SubtitleTrack[];
  metadata: MediaMetadata;
  videoWidth: number | null;
  videoHeight: number | null;
}

export interface AudioTrack {
  id: string;
  title: string;
  language: string | null;
  codec: string;
}

export interface MediaMetadata {
  displayTitle: string;
  originalTitle: string;
  tagline: string;
  overview: string;
  year: number | null;
  releaseDate: string;
  runtimeMinutes: number | null;
  rating: number | null;
  genres: string[];
  studios: string[];
  cast: MediaCastMember[];
  posterUrl: string;
  backdropUrl: string;
  source: string;
}

export interface MediaCastMember {
  name: string;
  character: string;
  profileUrl: string;
}

export interface SubtitleTrack {
  id: string;
  fileName: string;
  format: SubtitleFormat;
  language: string | null;
  deliveryUrl: string;
  codec: string;
  isText: boolean;
}

export type SubtitleFormat = 'WebVtt' | 'Srt' | 'Ass' | 'Pgs';

export interface SubtitleCue {
  startMs: number;
  endMs: number;
  text: string;
  style: SubtitleStyle;
}

export interface ImageSubtitleCue {
  startMs: number;
  endMs: number;
  imageDataUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  planeWidth: number;
  planeHeight: number;
}

export interface SubtitleStyle {
  alignment: 'BottomCenter';
  italic: boolean;
  bold: boolean;
  color: string | null;
}

export type Screen =
  | { name: 'checking' }
  | { name: 'setup' }
  | { name: 'loading' }
  | { name: 'home' }
  | { name: 'detail'; detail: MediaDetail }
  | { name: 'player'; detail: MediaDetail };

export type ClientPage = 'Library' | 'Folders' | 'Settings';
export type HomeFocusArea = 'rail' | 'top' | 'grid';
export type DetailFocusArea = 'play' | 'back' | 'cast';
export type PlaybackMode = 'direct' | 'transcode';
export type PlayerOptionRow = 'playPause' | 'progress' | 'subtitle' | 'audio' | 'playback';
export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type RemoteKey = 'up' | 'down' | 'left' | 'right' | 'enter' | 'back' | 'playPause' | 'play' | 'pause' | 'fastForward' | 'rewind';

export interface ServerEndpoint {
  url: string;
  health: HealthResponse | null;
  reachable: boolean;
}
