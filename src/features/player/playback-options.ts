import type { MediaDetail, PlaybackMode, PlayerOptionRow } from '../../shared/types';

export interface PlayerMenuItem {
  label: string;
  value: number;
}

export function playerMenuItems(row: PlayerOptionRow, detail: MediaDetail): PlayerMenuItem[] {
  if (row === 'subtitle') {
    return [{ label: 'Off', value: -1 }, ...detail.subtitleTracks.map((track, index) => ({ label: track.fileName, value: index }))];
  }
  if (row === 'audio') {
    return detail.audioTracks.length ? detail.audioTracks.map((track, index) => ({ label: track.title, value: index })) : [{ label: 'Default audio', value: 0 }];
  }
  if (row === 'playback') {
    return [
      { label: 'Direct Play', value: 0 },
      { label: 'Transcode', value: 1 },
    ];
  }
  return [];
}

export function selectedMenuIndex(
  row: PlayerOptionRow,
  state: {
    subtitleTrackIndex: number;
    audioTrackIndex: number;
    playbackMode: PlaybackMode;
  },
): number {
  if (row === 'subtitle') return state.subtitleTrackIndex + 1;
  if (row === 'audio') return Math.max(0, state.audioTrackIndex);
  if (row === 'playback') return state.playbackMode === 'direct' ? 0 : 1;
  return 0;
}
