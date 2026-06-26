import {
  FISHPLAYER_API_VERSION,
  type AudioTrack,
  type EmbyAuthSession,
  type EmbyAuthenticationResult,
  type EmbyItem,
  type EmbyItemsResponse,
  type EmbyMediaSource,
  type EmbyMediaStream,
  type EmbyPlaybackInfo,
  type EmbySystemInfo,
  type HealthResponse,
  type ImageSubtitleCue,
  type MediaCastMember,
  type MediaDetail,
  type MediaItem,
  type MediaMetadata,
  type SubtitleFormat,
  type SubtitleTrack,
} from '../shared/types';
import { deviceId, fileName, folderName, normalizeServerUrl } from '../shared/utils';
import { parsePgsSubtitle, parseSubtitleCues } from '../features/subtitles/subtitles';

export class EmbyClient {
  async fetchServerInfo(baseUrl: string): Promise<HealthResponse> {
    const info = await this.getJson<EmbySystemInfo>(`${normalizeServerUrl(baseUrl)}/System/Info/Public`);
    return {
      name: info.ServerName || 'FishPlayer Server',
      version: info.Version || FISHPLAYER_API_VERSION,
    };
  }

  async authenticate(baseUrl: string, username: string, password: string): Promise<EmbyAuthSession> {
    const serverUrl = normalizeServerUrl(baseUrl);
    const response = await this.postJson<EmbyAuthenticationResult>(
      `${serverUrl}/Users/AuthenticateByName`,
      { Username: username, Pw: password },
      null,
    );
    const session = {
      serverUrl,
      userId: String(response.User?.Id ?? ''),
      userName: response.User?.Name || username,
      accessToken: response.AccessToken || '',
    };
    if (!session.userId || !session.accessToken) throw new Error('Authentication response is missing user id or token');
    return session;
  }

  async fetchLibrary(session: EmbyAuthSession): Promise<MediaItem[]> {
    const url =
      `${session.serverUrl}/Users/${encodeURIComponent(session.userId)}/Items` +
      '?Recursive=true&IncludeItemTypes=Movie,Video,Episode' +
      '&Fields=Path,Overview,Genres,Studios,People,PremiereDate,ProductionYear,RunTimeTicks,CommunityRating,Taglines,MediaSources,MediaStreams' +
      '&SortBy=SortName&SortOrder=Ascending';
    const response = await this.getJson<EmbyItemsResponse>(url, session.accessToken);
    return (response.Items ?? []).map((item) => toMediaItem(item, session));
  }

  async fetchMedia(session: EmbyAuthSession, id: string): Promise<MediaDetail> {
    const item = await this.getJson<EmbyItem>(
      `${session.serverUrl}/Users/${encodeURIComponent(session.userId)}/Items/${encodeURIComponent(id)}` +
        '?Fields=Path,Overview,Genres,Studios,People,PremiereDate,ProductionYear,RunTimeTicks,CommunityRating,Taglines,MediaSources,MediaStreams',
      session.accessToken,
    );
    const playbackInfo = await this.fetchPlaybackInfo(session, id);
    const playableItem = withPlaybackInfo(item, playbackInfo);
    const mediaSource = primaryMediaSource(playableItem);
    const mediaSourceId = String(mediaSource.Id ?? item.Id ?? id);
    const audioTracks = audioStreams(playableItem).map(toAudioTrack);
    const subtitleTracks = toSubtitleTracks(playableItem, session);
    const firstAudioIndex = audioTracks[0]?.id ?? null;
    const directUrl = playbackUrl(item, session, mediaSourceId, 'direct');
    const transcodeUrl = playbackUrl(item, session, mediaSourceId, 'transcode', firstAudioIndex);
    return {
      item: toMediaItem(item, session),
      streamUrl: directUrl,
      subtitlesUrl: `${session.serverUrl}/Videos/${String(item.Id ?? id)}/${mediaSourceId}/Subtitles`,
      directStreamUrl: directUrl,
      transcodeStreamUrl: transcodeUrl,
      audioTracks,
      subtitleTracks,
      metadata: toMetadata(item, session),
      videoWidth: videoStream(playableItem)?.Width ?? null,
      videoHeight: videoStream(playableItem)?.Height ?? null,
    };
  }

  async fetchSubtitles(session: EmbyAuthSession, id: string): Promise<SubtitleTrack[]> {
    const item = await this.getJson<EmbyItem>(
      `${session.serverUrl}/Users/${encodeURIComponent(session.userId)}/Items/${encodeURIComponent(id)}?Fields=MediaSources,MediaStreams`,
      session.accessToken,
    );
    return toSubtitleTracks(withPlaybackInfo(item, await this.fetchPlaybackInfo(session, id)), session);
  }

  async fetchSubtitleCues(session: EmbyAuthSession, id: string, subtitle: SubtitleTrack): Promise<ReturnType<typeof parseSubtitleCues>> {
    const item = await this.getJson<EmbyItem>(
      `${session.serverUrl}/Users/${encodeURIComponent(session.userId)}/Items/${encodeURIComponent(id)}?Fields=MediaSources,MediaStreams`,
      session.accessToken,
    );
    const mediaSourceId = String(primaryMediaSource(withPlaybackInfo(item, await this.fetchPlaybackInfo(session, id))).Id ?? id);
    return parseSubtitleCues(await this.fetchFirstText(subtitleUrlCandidates(session, id, mediaSourceId, subtitle), session.accessToken));
  }

  async fetchImageSubtitleCues(session: EmbyAuthSession, id: string, subtitle: SubtitleTrack, minStartMs = 0, maxEndMs = Number.POSITIVE_INFINITY): Promise<ImageSubtitleCue[]> {
    const item = await this.getJson<EmbyItem>(
      `${session.serverUrl}/Users/${encodeURIComponent(session.userId)}/Items/${encodeURIComponent(id)}?Fields=MediaSources,MediaStreams`,
      session.accessToken,
    );
    const playableItem = withPlaybackInfo(item, await this.fetchPlaybackInfo(session, id));
    const mediaSourceId = String(primaryMediaSource(playableItem).Id ?? id);
    const video = videoStream(playableItem);
    const urls = pgsUrlCandidates(session, id, mediaSourceId, subtitle, minStartMs);
    let lastError: unknown = null;
    for (const url of urls) {
      try {
        const bytes = await this.getBytes(url, session.accessToken);
        const cues = await parsePgsSubtitle(bytes, video?.Width ?? null, video?.Height ?? null, minStartMs, maxEndMs);
        if (cues.length || minStartMs <= 0 || !url.includes(`/${Math.floor(minStartMs * 10000)}/Stream`)) return cues;
        const relativeCues = await parsePgsSubtitle(bytes, video?.Width ?? null, video?.Height ?? null, 0, maxEndMs - minStartMs);
        return relativeCues.map((cue) => ({ ...cue, startMs: cue.startMs + minStartMs, endMs: cue.endMs + minStartMs }));
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError instanceof Error ? lastError : new Error('No PGS subtitle candidate loaded');
  }

  private async fetchPlaybackInfo(session: EmbyAuthSession, id: string): Promise<EmbyPlaybackInfo> {
    try {
      return await this.getJson<EmbyPlaybackInfo>(
        `${session.serverUrl}/Items/${encodeURIComponent(id)}/PlaybackInfo?UserId=${encodeURIComponent(session.userId)}`,
        session.accessToken,
      );
    } catch {
      return { MediaSources: [] };
    }
  }

  private async getJson<T>(url: string, token: string | null = null): Promise<T> {
    const text = await this.getText(url, token);
    try {
      return JSON.parse(text) as T;
    } catch (error) {
      console.error('[FishPlayer] JSON decode failed', url, text.slice(0, 2000));
      throw error;
    }
  }

  private async getText(url: string, token: string | null = null): Promise<string> {
    const response = await fetch(url, requestInit('GET', null, token));
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
    return response.text();
  }

  private async getBytes(url: string, token: string | null = null): Promise<Uint8Array> {
    const response = await fetch(url, requestInit('GET', null, token));
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
    return new Uint8Array(await response.arrayBuffer());
  }

  private async fetchFirstText(urls: string[], token: string): Promise<string> {
    let lastError: unknown = null;
    for (const url of urls) {
      try {
        return await this.getText(url, token);
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError instanceof Error ? lastError : new Error('No subtitle candidate loaded');
  }

  private async postJson<T>(url: string, body: unknown, token: string | null): Promise<T> {
    const response = await fetch(url, requestInit('POST', JSON.stringify(body), token));
    const text = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
    return JSON.parse(text) as T;
  }
}

function requestInit(method: string, body: string | null, token: string | null): RequestInit {
  const authorization = `MediaBrowser Client="FishPlayer TV", Device="Tizen", DeviceId="${deviceId()}", Version="${FISHPLAYER_API_VERSION}"`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: authorization,
    'X-Emby-Authorization': authorization,
  };
  if (token) headers['X-Emby-Token'] = token;
  return { method, headers, body: body ?? undefined };
}

function toMediaItem(item: EmbyItem, session: EmbyAuthSession): MediaItem {
  const mediaSource = primaryMediaSource(item);
  const streams = mediaSource.MediaStreams ?? item.MediaStreams ?? [];
  const video = streams.find((stream) => equalsType(stream, 'Video'));
  const audio = streams.find((stream) => equalsType(stream, 'Audio'));
  const path = mediaSource.Path || item.Path || '';
  return {
    id: String(item.Id ?? ''),
    title: item.Name || fileName(path) || 'Untitled',
    fileName: fileName(path) || item.Name || 'Untitled',
    folder: folderName(path),
    metadata: toMetadata(item, session),
    sizeBytes: mediaSource.Size ?? 0,
    durationMs: Math.floor((item.RunTimeTicks ?? mediaSource.RunTimeTicks ?? 0) / 10000) || null,
    videoTag: video ? resolutionLabel(video) : null,
    audioTag: audio ? audio.DisplayTitle || audio.Codec?.toUpperCase() || null : null,
    hdr: video ? isHdr(video) : false,
    atmos: audio ? isAtmos(audio) : false,
    hasSubtitles: subtitleStreams(item).length > 0,
  };
}

function toMetadata(item: EmbyItem, session: EmbyAuthSession): MediaMetadata {
  const id = String(item.Id ?? '');
  const tags = item.ImageTags ?? {};
  const backdrops = item.BackdropImageTags ?? [];
  const token = encodeURIComponent(session.accessToken);
  return {
    displayTitle: item.Name || '',
    originalTitle: item.OriginalTitle || '',
    tagline: item.Taglines?.[0] ?? '',
    overview: item.Overview || '',
    year: item.ProductionYear ?? null,
    releaseDate: (item.PremiereDate || '').slice(0, 10),
    runtimeMinutes: Math.floor((item.RunTimeTicks ?? primaryMediaSource(item).RunTimeTicks ?? 0) / 600000000) || null,
    rating: item.CommunityRating ?? null,
    genres: item.Genres ?? [],
    studios: (item.Studios ?? []).map((studio) => studio.Name).filter((name): name is string => Boolean(name)),
    cast: (item.People ?? [])
      .filter((person) => (person.Type || '').toLowerCase() === 'actor')
      .map<MediaCastMember>((person) => ({
        name: person.Name || '',
        character: person.Role || '',
        profileUrl: person.Id ? `${session.serverUrl}/Items/${person.Id}/Images/Primary?maxWidth=240&quality=90&api_key=${token}` : '',
      })),
    posterUrl: tags.Primary ? `${session.serverUrl}/Items/${id}/Images/Primary?maxWidth=600&quality=90&api_key=${token}` : '',
    backdropUrl: backdrops.length ? `${session.serverUrl}/Items/${id}/Images/Backdrop/0?maxWidth=1280&quality=90&api_key=${token}` : '',
    source: 'emby',
  };
}

function primaryMediaSource(item: EmbyItem): EmbyMediaSource {
  return item.MediaSources?.[0] ?? { Id: item.Id, Path: item.Path, MediaStreams: item.MediaStreams };
}

function withPlaybackInfo(item: EmbyItem, playbackInfo: EmbyPlaybackInfo): EmbyItem {
  return playbackInfo.MediaSources?.length ? { ...item, MediaSources: playbackInfo.MediaSources } : item;
}

function allMediaStreams(item: EmbyItem): EmbyMediaStream[] {
  return primaryMediaSource(item).MediaStreams?.length ? primaryMediaSource(item).MediaStreams ?? [] : item.MediaStreams ?? [];
}

function subtitleStreams(item: EmbyItem): EmbyMediaStream[] {
  return allMediaStreams(item).filter((stream) => equalsType(stream, 'Subtitle') || stream.IsTextSubtitleStream);
}

function audioStreams(item: EmbyItem): EmbyMediaStream[] {
  return allMediaStreams(item).filter((stream) => equalsType(stream, 'Audio'));
}

function videoStream(item: EmbyItem): EmbyMediaStream | null {
  return allMediaStreams(item).find((stream) => equalsType(stream, 'Video')) ?? null;
}

function toSubtitleTracks(item: EmbyItem, session: EmbyAuthSession): SubtitleTrack[] {
  return subtitleStreams(item).map((stream) => ({
    id: String(stream.Index ?? 0),
    fileName: stream.DisplayTitle || stream.Title || stream.Codec || `Subtitle ${stream.Index ?? ''}`,
    format: subtitleFormat(stream.Codec || ''),
    language: stream.Language ?? null,
    deliveryUrl: resolveEmbyUrl(stream.DeliveryUrl || '', session),
    codec: stream.Codec || '',
    isText: isTextSubtitle(stream),
  }));
}

function toAudioTrack(stream: EmbyMediaStream): AudioTrack {
  return {
    id: String(stream.Index ?? 0),
    title: stream.DisplayTitle || [stream.Language, stream.Codec?.toUpperCase()].filter(Boolean).join(' ') || `Audio ${stream.Index ?? ''}`,
    language: stream.Language ?? null,
    codec: stream.Codec || '',
  };
}

function playbackUrl(item: EmbyItem, session: EmbyAuthSession, mediaSourceId: string, mode: 'direct' | 'transcode', audioIndex: string | null = null): string {
  const id = encodeURIComponent(String(item.Id ?? ''));
  const common = [
    `MediaSourceId=${encodeURIComponent(mediaSourceId)}`,
    audioIndex ? `AudioStreamIndex=${encodeURIComponent(audioIndex)}` : '',
    `api_key=${encodeURIComponent(session.accessToken)}`,
  ]
    .filter(Boolean)
    .join('&');
  if (mode === 'transcode') {
    return `${session.serverUrl}/Videos/${id}/master.m3u8?${common}&VideoCodec=h264&AudioCodec=aac&MaxStreamingBitrate=8000000`;
  }
  return `${session.serverUrl}/Videos/${id}/stream?static=true&${common}`;
}

function subtitleUrlCandidates(session: EmbyAuthSession, itemId: string, mediaSourceId: string, subtitle: SubtitleTrack): string[] {
  const base = `${session.serverUrl}/Videos/${encodeURIComponent(itemId)}/${encodeURIComponent(mediaSourceId)}/Subtitles/${encodeURIComponent(subtitle.id)}`;
  const delivered = subtitle.deliveryUrl || '';
  return unique(
    [
      delivered && withSubtitleStartPosition(delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.vtt'), 'vtt'),
      delivered && withSubtitleStartPosition(delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.srt'), 'srt'),
      delivered && delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.vtt'),
      delivered && delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.srt'),
      delivered,
      `${base}/0/Stream.vtt`,
      `${base}/0/Stream.srt`,
      `${base}/Stream.vtt`,
      `${base}/Stream.srt`,
    ]
      .filter(Boolean)
      .map((url) => ensureApiKey(url, session.accessToken)),
  );
}

function pgsUrlCandidates(session: EmbyAuthSession, itemId: string, mediaSourceId: string, subtitle: SubtitleTrack, startMs: number): string[] {
  const base = `${session.serverUrl}/Videos/${encodeURIComponent(itemId)}/${encodeURIComponent(mediaSourceId)}/Subtitles/${encodeURIComponent(subtitle.id)}`;
  const delivered = subtitle.deliveryUrl || '';
  const startTicks = Math.max(0, Math.floor(startMs * 10000));
  return unique(
    [
      delivered && withSubtitleStartPosition(delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.sup'), 'sup', startTicks),
      delivered && withSubtitleStartPosition(delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.pgs'), 'pgs', startTicks),
      delivered && delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.sup'),
      delivered && delivered.replace(/Stream\.[A-Za-z0-9]+/, 'Stream.pgs'),
      delivered,
      `${base}/${startTicks}/Stream.sup`,
      `${base}/${startTicks}/Stream.pgs`,
      `${base}/Stream.sup`,
      `${base}/Stream.pgs`,
      `${base}/Stream`,
    ]
      .filter(Boolean)
      .map((url) => ensureApiKey(url, session.accessToken)),
  );
}

function withSubtitleStartPosition(url: string, format: string, startTicks = 0): string {
  return url.replace(/Subtitles\/([^/]+)(?:\/\d+)?\/Stream\.[A-Za-z0-9]+/, `Subtitles/$1/${startTicks}/Stream.${format}`);
}

function resolveEmbyUrl(url: string, session: EmbyAuthSession): string {
  if (!url) return '';
  return url.startsWith('http://') || url.startsWith('https://') ? url : `${session.serverUrl}/${url.replace(/^\/+/, '')}`;
}

function ensureApiKey(url: string, token: string): string {
  if (url.includes('api_key=') || url.includes('X-Emby-Token=')) return url;
  return `${url}${url.includes('?') ? '&' : '?'}api_key=${encodeURIComponent(token)}`;
}

function equalsType(stream: EmbyMediaStream, type: string): boolean {
  return (stream.Type || '').toLowerCase() === type.toLowerCase();
}

function isTextSubtitle(stream: EmbyMediaStream): boolean {
  const codec = (stream.Codec || '').toLowerCase();
  return Boolean(stream.IsTextSubtitleStream) || ['srt', 'subrip', 'ass', 'ssa', 'vtt', 'webvtt', 'txt'].includes(codec);
}

function subtitleFormat(codec: string): SubtitleFormat {
  const normalized = codec.toLowerCase();
  if (normalized === 'vtt' || normalized === 'webvtt') return 'WebVtt';
  if (normalized === 'ass' || normalized === 'ssa') return 'Ass';
  if (normalized === 'pgs' || normalized === 'pgssub' || normalized === 'hdmv_pgs_subtitle') return 'Pgs';
  return 'Srt';
}

function resolutionLabel(stream: EmbyMediaStream): string | null {
  if ((stream.Width ?? 0) >= 3800 || (stream.Height ?? 0) >= 2000) return '4K';
  if ((stream.Height ?? 0) >= 1080) return '1080p';
  if ((stream.Height ?? 0) >= 720) return '720p';
  return stream.Codec?.toUpperCase() || null;
}

function isHdr(stream: EmbyMediaStream): boolean {
  return `${stream.VideoRange || ''} ${stream.VideoRangeType || ''} ${stream.DisplayTitle || ''} ${stream.Title || ''}`.toLowerCase().includes('hdr');
}

function isAtmos(stream: EmbyMediaStream): boolean {
  const text = `${stream.Codec || ''} ${stream.DisplayTitle || ''} ${stream.Title || ''}`.toLowerCase();
  return text.includes('atmos') || text.includes('truehd');
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values));
}
