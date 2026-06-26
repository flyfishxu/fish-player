import { html, nothing, type TemplateResult } from 'lit';
import { playerMenuItems } from '../../features/player/playback-options';
import type { IconName } from '../components/common/icon';
import type { ImageSubtitleCue, MediaDetail, PlaybackMode, PlayerOptionRow, PlayerStatus, SubtitleCue } from '../../shared/types';
import { formatTime } from '../../shared/utils';
import { renderActionButton } from '../components';

export interface PlayerPageProps {
  detail: MediaDetail;
  nowMs: number;
  textCues: SubtitleCue[];
  imageCues: ImageSubtitleCue[];
  playerControlsVisible: boolean;
  playerStatus: PlayerStatus;
  playbackMode: PlaybackMode;
  subtitleStatus: string;
  subtitleTrackIndex: number;
  audioTrackIndex: number;
  playerOptionRow: PlayerOptionRow;
  playerMenuVisible: boolean;
  playerMenuItemIndex: number;
  playerMenuStyle: string;
  focusClass(id: string): string;
  seekFromClick(event: MouseEvent, duration: number): void;
  activateControl(row: PlayerOptionRow): void;
  applyMenuSelection(index: number): void;
}

export function renderPlayerPage(props: PlayerPageProps): TemplateResult {
  const { detail } = props;
  const activeCue = props.textCues.find((cue) => props.nowMs >= cue.startMs && props.nowMs < cue.endMs);
  const activeImageCues = props.imageCues.filter((cue) => props.nowMs >= cue.startMs && props.nowMs < cue.endMs);
  const duration = detail.item.durationMs || 1;
  const pct = Math.max(0, Math.min(100, (props.nowMs / duration) * 100));
  const selectedSubtitle = detail.subtitleTracks[props.subtitleTrackIndex] ?? null;
  const selectedAudio = detail.audioTracks[props.audioTrackIndex] ?? null;

  return html`<section class="player-overlay">
    <div class=${`player-top ${props.playerControlsVisible ? '' : 'hidden'}`}>
      <div class="player-title">${detail.item.title}</div>
      <md-chip-set class="badges">
        <md-assist-chip label=${props.playbackMode === 'direct' ? 'Direct' : 'Transcode'}></md-assist-chip>
        <md-assist-chip label=${props.subtitleStatus}></md-assist-chip>
      </md-chip-set>
    </div>
    <div class="pgs-layer">${activeImageCues.map((cue) => renderPgsCue(cue, detail))}</div>
    <div class="subtitle-text">${activeCue ? html`<span>${activeCue.text}</span>` : nothing}</div>
    <div class=${`player-controls ${props.playerControlsVisible ? '' : 'hidden'}`}>
      <div class="player-progress-row">
        <div
          class=${`progress-touch ${props.focusClass('player-progress')}`}
          data-tv-focus="player-progress"
          data-tv-focus-group="player-progress"
          data-tv-down="player-playPause"
          @click=${(event: MouseEvent) => props.seekFromClick(event, duration)}
        >
          <div class="progress-track"><div class="progress-fill" style=${`width:${pct}%`}></div></div>
        </div>
      </div>
      <div class="player-command-row">
        <div class="player-primary-controls">
          ${renderPlayerButton(props, 'playPause', props.playerStatus === 'playing' ? 'Pause' : 'Play', props.playerStatus === 'playing' ? 'pause' : 'play')}
        </div>
        <div class="time-label">${formatTime(props.nowMs)} / ${formatTime(detail.item.durationMs || 0)}</div>
        <div class="player-option-controls">
          ${renderPlayerButton(props, 'subtitle', selectedSubtitle?.fileName ?? 'Subtitles off', 'subtitles')}
          ${renderPlayerButton(props, 'audio', selectedAudio?.title ?? 'Default audio', 'audio')}
          ${renderPlayerButton(props, 'playback', 'Encode', 'tune')}
        </div>
      </div>
    </div>
    ${props.playerMenuVisible ? renderPlayerMenu(props) : nothing}
  </section>`;
}

function renderPlayerButton(props: PlayerPageProps, row: PlayerOptionRow, label: string, iconName: IconName): TemplateResult {
  return renderActionButton({
    focusId: `player-${row}`,
    focusGroup: 'player-controls',
    tvUp: 'player-progress',
    variant: 'tonal',
    label,
    iconName,
    className: `tv-action ${props.focusClass(`player-${row}`)}`,
    onClick: () => props.activateControl(row),
  });
}

function renderPlayerMenu(props: PlayerPageProps): TemplateResult {
  const items = playerMenuItems(props.playerOptionRow, props.detail);
  return html`<md-list class="menu" style=${props.playerMenuStyle}>
    ${items.map(
      (item, index) => html`<md-list-item
        class=${`menu-item ${props.focusClass(`player-menu-${index}`)}`}
        data-tv-focus=${`player-menu-${index}`}
        data-tv-focus-group="player-menu"
        data-tv-up=${index > 0 ? `player-menu-${index - 1}` : nothing}
        data-tv-down=${index < items.length - 1 ? `player-menu-${index + 1}` : nothing}
        tabindex="-1"
        @click=${() => props.applyMenuSelection(index)}
      >
        <div slot="headline">${item.label}</div>
      </md-list-item>`,
    )}
  </md-list>`;
}

function renderPgsCue(cue: ImageSubtitleCue, detail: MediaDetail): TemplateResult {
  const viewWidth = window.innerWidth;
  const viewHeight = window.innerHeight;
  const planeWidth = cue.planeWidth || detail.videoWidth || 1920;
  const planeHeight = cue.planeHeight || detail.videoHeight || 1080;
  const scale = Math.min(viewWidth / planeWidth, viewHeight / planeHeight);
  const offsetX = (viewWidth - planeWidth * scale) / 2;
  const offsetY = (viewHeight - planeHeight * scale) / 2;
  return html`<img
    src=${cue.imageDataUrl}
    alt=""
    style=${`left:${offsetX + cue.x * scale}px;top:${offsetY + cue.y * scale}px;width:${cue.width * scale}px;height:${cue.height * scale}px`}
  />`;
}
