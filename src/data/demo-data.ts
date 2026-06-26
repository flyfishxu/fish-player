import type { EmbyAuthSession, HealthResponse, ImageSubtitleCue, MediaDetail, MediaItem, SubtitleCue, SubtitleTrack } from '../shared/types';

const demoPoster =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80';
const demoBackdrop =
  'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1280&q=80';

export class DemoEmbyClient {
  async fetchServerInfo(): Promise<HealthResponse> {
    return { name: 'Demo Emby Server', version: 'demo' };
  }

  async authenticate(baseUrl: string, username: string): Promise<EmbyAuthSession> {
    return { serverUrl: baseUrl, userId: 'demo-user', userName: username || 'demo', accessToken: 'demo-token' };
  }

  async fetchLibrary(): Promise<MediaItem[]> {
    return demoItems;
  }

  async fetchMedia(_session: EmbyAuthSession, id: string): Promise<MediaDetail> {
    const item = demoItems.find((candidate) => candidate.id === id) ?? demoItems[0];
    if (!item) throw new Error('No demo media');
    return {
      item,
      streamUrl: demoVideo,
      directStreamUrl: demoVideo,
      transcodeStreamUrl: demoVideo,
      subtitlesUrl: '',
      audioTracks: [
        { id: '0', title: 'English AAC 5.1', language: 'eng', codec: 'aac' },
        { id: '1', title: 'Mandarin AAC 2.0', language: 'zho', codec: 'aac' },
      ],
      subtitleTracks: [
        { id: '0', fileName: 'English WebVTT', format: 'WebVtt', language: 'eng', deliveryUrl: '', codec: 'vtt', isText: true },
      ],
      metadata: item.metadata,
      videoWidth: 1920,
      videoHeight: 1080,
    };
  }

  async fetchSubtitles(): Promise<SubtitleTrack[]> {
    return [{ id: '0', fileName: 'English WebVTT', format: 'WebVtt', language: 'eng', deliveryUrl: '', codec: 'vtt', isText: true }];
  }

  async fetchSubtitleCues(): Promise<SubtitleCue[]> {
    return [
      { startMs: 1000, endMs: 4000, text: 'FishPlayer Material Web demo subtitle', style: subtitleStyle },
      { startMs: 5000, endMs: 8500, text: 'Directional keys control every surface.', style: subtitleStyle },
    ];
  }

  async fetchImageSubtitleCues(): Promise<ImageSubtitleCue[]> {
    return [];
  }
}

const subtitleStyle = {
  alignment: 'BottomCenter' as const,
  italic: false,
  bold: false,
  color: null,
};

const demoVideo = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

const demoItems: MediaItem[] = Array.from({ length: 18 }, (_, index) => {
  const year = 2010 + (index % 14);
  const title = ['Midnight Archive', 'Signal Path', 'North Terminal', 'Blue Horizon', 'Silent Orbit', 'The Long Room'][index % 6] ?? 'Demo';
  return {
    id: `demo-${index}`,
    title: `${title} ${index + 1}`,
    fileName: `${title.toLowerCase().replaceAll(' ', '-')}-${index + 1}.mkv`,
    folder: index % 2 === 0 ? 'Movies' : 'Series',
    sizeBytes: 8_000_000_000,
    durationMs: 7_200_000 + index * 60_000,
    videoTag: index % 3 === 0 ? '4K' : '1080p',
    audioTag: index % 4 === 0 ? 'Atmos' : 'AAC',
    hdr: index % 3 === 0,
    atmos: index % 4 === 0,
    hasSubtitles: true,
    metadata: {
      displayTitle: `${title} ${index + 1}`,
      originalTitle: '',
      tagline: 'A demo entry for TV layout verification',
      overview:
        'A cinematic demo item used to validate the FishPlayer Material Web layout, remote focus, metadata density, and playback surfaces on wide screens.',
      year,
      releaseDate: `${year}-05-12`,
      runtimeMinutes: 110 + index,
      rating: 7.2 + (index % 5) / 10,
      genres: ['Drama', 'Science Fiction', 'Adventure'].slice(0, (index % 3) + 1),
      studios: ['Fish Studio', 'Demo Pictures'],
      cast: [
        { name: 'Alex Chen', character: 'Director', profileUrl: '' },
        { name: 'Mira Stone', character: 'Lead', profileUrl: '' },
        { name: 'Jon Reyes', character: 'Pilot', profileUrl: '' },
      ],
      posterUrl: demoPoster,
      backdropUrl: demoBackdrop,
      source: 'demo',
    },
  };
});
