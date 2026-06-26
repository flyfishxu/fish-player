import '../styles/global.css';
import '../ui/components/material/register';
import { DEFAULT_EMBY_USERNAME, navItems, type FishPlayerApi } from './config';
import { appStyles } from '../styles/app-styles';
import { LitElement, html, type TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { EmbyClient } from '../api/emby';
import { DemoEmbyClient } from '../data/demo-data';
import { TvFocusController } from '../navigation/tv-focus';
import { isDirectionKey, parseIntId, playerRowFromFocusId } from '../navigation/navigation';
import { playerMenuItems, selectedMenuIndex } from '../features/player/playback-options';
import { createPlayer, type MediaPlayer } from '../features/player/player';
import { registerRemoteKeys } from '../input/remote';
import {
  loadAuthSession,
  loadServerUrl,
  loadServerUrls,
  removeAuthSession,
  saveAuthSession,
  saveServerUrl,
  saveServerUrls,
} from '../storage/local-storage';
import type {
  ClientPage,
  EmbyAuthSession,
  HealthResponse,
  ImageSubtitleCue,
  MediaDetail,
  MediaItem,
  PlaybackMode,
  PlayerOptionRow,
  PlayerStatus,
  RemoteKey,
  Screen,
  ServerEndpoint,
  SubtitleCue,
} from '../shared/types';
import { FISHPLAYER_DEFAULT_PORT } from '../shared/types';
import { folderLabel, gridColumnsForWidth, normalizeServerUrl, normalizedServerUrls, playbackUrlFor } from '../shared/utils';
import { renderDetailPage, renderHomePage, renderPlayerPage, renderSetupPage, renderStatusPage } from '../ui/pages';

declare const __DEMO_MODE__: boolean;

const PGS_WINDOW_MS = 120000;
const PGS_PREFETCH_MARGIN_MS = 30000;

@customElement('fish-player-app')
export class FishPlayerApp extends LitElement {
  static styles = appStyles;

  private readonly api: FishPlayerApi = __DEMO_MODE__ ? new DemoEmbyClient() : new EmbyClient();
  private readonly player: MediaPlayer = createPlayer();
  private readonly focusController = new TvFocusController();
  private unregisterRemoteKeys: (() => void) | null = null;
  private progressTimer: number | null = null;
  private pgsFrameTimer: number | null = null;
  private pgsFrameKey = '';
  private readonly pgsImageElements = new Map<string, HTMLImageElement>();
  private controlsTimer: number | null = null;
  private resizeListener: (() => void) | null = null;
  private subtitleLoadId = 0;
  private readonly textSubtitleCache = new Map<string, SubtitleCue[]>();
  private readonly imageSubtitleCache = new Map<string, { startMs: number; endMs: number; cues: ImageSubtitleCue[] }>();
  private pgsWindowLoading = false;

  @state() private screen: Screen = { name: 'checking' };
  @state() private serverUrl = loadServerUrl() ?? `http://127.0.0.1:${FISHPLAYER_DEFAULT_PORT}`;
  @state() private draftServerUrl = this.serverUrl;
  @state() private draftUsername = DEFAULT_EMBY_USERNAME;
  @state() private draftPassword = '';
  @state() private authSession: EmbyAuthSession | null = null;
  @state() private savedServerUrls = normalizedServerUrls([...loadServerUrls(), this.serverUrl]);
  @state() private serverEndpoints: ServerEndpoint[] = this.savedServerUrls.map((url) => ({ url, health: null, reachable: false }));
  @state() private selectedNavIndex = 0;
  @state() private focusedId: string | null = null;
  @state() private cardIndex = 0;
  @state() private playerMenuVisible = false;
  @state() private playerOptionRow: PlayerOptionRow = 'playPause';
  @state() private playerMenuItemIndex = 0;
  @state() private playerMenuStyle = '';
  @state() private playerControlsVisible = true;
  @state() private playerStatus: PlayerStatus = 'idle';
  @state() private playbackMode: PlaybackMode = 'direct';
  @state() private audioTrackIndex = 0;
  @state() private subtitleTrackIndex = -1;
  @state() private library: MediaItem[] = [];
  @state() private statusText = 'Checking server connection';
  @state() private settingsStatus = 'Add a server URL or switch to a saved server.';
  @state() private gridColumns = gridColumnsForWidth(window.innerWidth);
  @state() private nowMs = 0;
  @state() private textCues: SubtitleCue[] = [];
  @state() private imageCues: ImageSubtitleCue[] = [];
  @state() private subtitleStatus = 'Subtitles off';

  connectedCallback(): void {
    super.connectedCallback();
    this.unregisterRemoteKeys = registerRemoteKeys((key) => this.handleRemoteKey(key));
    this.resizeListener = () => {
      this.gridColumns = gridColumnsForWidth(window.innerWidth);
      this.requestUpdate();
    };
    window.addEventListener('resize', this.resizeListener);
    this.player.setListener((status) => {
      this.playerStatus = status;
      if (status === 'playing') this.scheduleHideControls();
    });
    void this.bootstrap();
  }

  disconnectedCallback(): void {
    this.unregisterRemoteKeys?.();
    if (this.resizeListener) window.removeEventListener('resize', this.resizeListener);
    this.stopProgressTimer();
    super.disconnectedCallback();
  }

  protected updated(): void {
    this.syncFocus();
    this.scrollFocusedIntoView();
    this.syncCardBadgeMarquees();
    if (this.screen.name === 'player' && this.imageCues.length) {
      this.renderPgsFrame(this.screen.detail, this.player.currentTimeMs());
    }
  }

  render(): TemplateResult {
    return html`<main class=${`shell ${this.screen.name === 'player' ? 'player' : ''}`}>${this.renderScreen()}</main>`;
  }

  private renderScreen(): TemplateResult {
    if (this.screen.name === 'checking') return renderStatusPage(this.statusText, true);
    if (this.screen.name === 'loading') return renderStatusPage('Loading', true);
    if (this.screen.name === 'setup') {
      return renderSetupPage({
        serverUrl: this.serverUrl,
        draftUsername: this.draftUsername,
        draftPassword: this.draftPassword,
        statusText: this.statusText,
        focusClass: (id) => this.focusClass(id),
        setServerUrl: (value) => (this.serverUrl = value),
        setDraftServerUrl: (value) => (this.draftServerUrl = value),
        setDraftUsername: (value) => (this.draftUsername = value),
        setDraftPassword: (value) => (this.draftPassword = value),
        connect: () => this.connect(),
      });
    }
    if (this.screen.name === 'detail') {
      const { detail } = this.screen;
      return renderDetailPage({
        detail,
        focusClass: (id) => this.focusClass(id),
        play: () => this.openPlayer(detail),
        back: () => (this.screen = { name: 'home' }),
      });
    }
    if (this.screen.name === 'player') {
      return renderPlayerPage({
        detail: this.screen.detail,
        nowMs: this.nowMs,
        textCues: this.textCues,
        playerControlsVisible: this.playerControlsVisible,
        playerStatus: this.playerStatus,
        playbackMode: this.playbackMode,
        subtitleStatus: this.subtitleStatus,
        subtitleTrackIndex: this.subtitleTrackIndex,
        audioTrackIndex: this.audioTrackIndex,
        playerOptionRow: this.playerOptionRow,
        playerMenuVisible: this.playerMenuVisible,
        playerMenuItemIndex: this.playerMenuItemIndex,
        playerMenuStyle: this.playerMenuStyle,
        focusClass: (id) => this.focusClass(id),
        seekFromClick: (event, duration) => this.seekFromClick(event, duration),
        activateControl: (row) => this.activatePlayerControl(row),
        applyMenuSelection: (index) => this.applyMenuSelection(index),
      });
    }
    return renderHomePage({
      page: this.currentPage(),
      subtitle: this.pageSubtitle(this.currentPage()),
      selectedNavIndex: this.selectedNavIndex,
      library: this.library,
      gridColumns: this.gridColumns,
      serverEndpoints: this.serverEndpoints,
      draftServerUrl: this.draftServerUrl,
      draftUsername: this.draftUsername,
      draftPassword: this.draftPassword,
      settingsStatus: this.settingsStatus,
      activeUrl: this.normalizedUrl(),
      focusClass: (id) => this.focusClass(id),
      selectNav: (index) => this.selectNav(index),
      refresh: () => this.loadLibrary(this.normalizedUrl()),
      openCard: (index) => this.openCard(index),
      openFolder: (folder) => this.openFolder(folder),
      connectSavedUrl: (url) => this.connectSavedUrl(url),
      addOrSwitchServer: () => this.addOrSwitchServer(),
      logout: () => this.logout(),
      setDraftServerUrl: (value) => (this.draftServerUrl = value),
      setDraftUsername: (value) => (this.draftUsername = value),
      setDraftPassword: (value) => (this.draftPassword = value),
    });
  }

  private async bootstrap(): Promise<void> {
    if (!loadServerUrl() && !__DEMO_MODE__) {
      this.showSetup();
      return;
    }
    if (__DEMO_MODE__) {
      await this.connectTo(this.serverUrl, true);
      return;
    }
    const normalized = normalizeServerUrl(this.serverUrl);
    this.authSession = loadAuthSession(normalized);
    this.draftUsername = this.authSession?.userName ?? DEFAULT_EMBY_USERNAME;
    this.refreshSavedServerHealth();
    if (this.authSession) {
      await this.loadLibrary(normalized);
    } else {
      this.showSetup();
    }
  }

  private async connect(): Promise<void> {
    await this.connectTo(this.serverUrl, true);
  }

  private async addOrSwitchServer(): Promise<void> {
    await this.connectTo(this.draftServerUrl, false);
  }

  private async connectSavedUrl(url: string): Promise<void> {
    await this.connectTo(url, false);
  }

  private logout(): void {
    const activeUrl = this.normalizedUrl();
    removeAuthSession(activeUrl);
    this.authSession = null;
    this.library = [];
    this.cardIndex = 0;
    this.draftPassword = '';
    this.statusText = `Signed out of ${activeUrl}`;
    this.settingsStatus = `${this.statusText}. Sign in again to load the library.`;
    this.focusedId = 'settings-switch';
  }

  private showSetup(): void {
    this.screen = { name: 'setup' };
    this.focusedId = 'setup-server';
  }

  private async connectTo(rawUrl: string, fallbackToSetup: boolean): Promise<void> {
    const baseUrl = normalizeServerUrl(rawUrl);
    if (!baseUrl) {
      this.statusText = 'Server URL is empty';
      this.settingsStatus = this.statusText;
      return;
    }
    this.statusText = 'Connecting';
    this.settingsStatus = `Connecting to ${baseUrl}`;
    try {
      const health = await this.api.fetchServerInfo(baseUrl);
      const saved = loadAuthSession(baseUrl);
      const session =
        this.draftPassword || !saved?.accessToken
          ? await this.api.authenticate(baseUrl, this.draftUsername || saved?.userName || DEFAULT_EMBY_USERNAME, this.draftPassword)
          : saved;
      this.persistServers(baseUrl, this.savedServerUrls);
      this.updateServerEndpoint(baseUrl, health, true);
      this.authSession = session;
      saveAuthSession(session);
      this.draftUsername = session.userName;
      this.draftPassword = '';
      this.serverUrl = baseUrl;
      this.draftServerUrl = baseUrl;
      this.statusText = `Connected to ${health.name} ${health.version} as ${session.userName || 'local'}`;
      this.settingsStatus = this.statusText;
      await this.loadLibrary(baseUrl);
    } catch (error) {
      this.updateServerEndpoint(baseUrl, null, false);
      this.statusText = error instanceof Error ? error.message : 'Connection failed';
      this.settingsStatus = this.statusText;
      if (fallbackToSetup) this.showSetup();
    }
  }

  private async loadLibrary(baseUrl: string): Promise<void> {
    const session = this.sessionFor(baseUrl);
    if (!session) {
      this.statusText = 'Please sign in to Emby';
      this.showSetup();
      return;
    }
    this.screen = { name: 'loading' };
    try {
      this.library = await this.api.fetchLibrary(session);
      this.cardIndex = 0;
      this.screen = { name: 'home' };
      this.focusedId = this.defaultFocusId();
    } catch (error) {
      this.statusText = error instanceof Error ? error.message : 'Unable to load library';
      this.showSetup();
    }
  }

  private async openCard(index: number): Promise<void> {
    const item = this.library[index];
    const session = this.sessionFor();
    if (!item || !session) return;
    this.screen = { name: 'loading' };
    try {
      const detail = await this.api.fetchMedia(session, item.id);
      if (!detail.subtitleTracks.length) {
        detail.subtitleTracks = await this.api.fetchSubtitles(session, item.id).catch(() => []);
      }
      this.screen = { name: 'detail', detail };
      this.focusedId = 'detail-play';
    } catch (error) {
      this.statusText = error instanceof Error ? error.message : 'Unable to open media';
      this.screen = { name: 'home' };
    }
  }

  private openPlayer(detail: MediaDetail): void {
    this.playbackMode = 'direct';
    this.audioTrackIndex = detail.audioTracks.length ? 0 : -1;
    this.subtitleTrackIndex = -1;
    this.playerOptionRow = 'playPause';
    this.playerMenuVisible = false;
    this.playerMenuItemIndex = 0;
    this.playerMenuStyle = '';
    this.playerControlsVisible = true;
    this.textCues = [];
    this.imageCues = [];
    this.clearPgsLayer();
    this.stopPgsFrameTimer();
    this.pgsWindowLoading = false;
    this.subtitleStatus = detail.subtitleTracks.length ? 'Subtitles off' : 'No subtitle tracks';
    this.playerStatus = 'loading';
    this.screen = { name: 'player', detail };
    this.focusedId = 'player-playPause';
    this.player.open(playbackUrlFor(detail, this.playbackMode, detail.audioTracks[0]?.id ?? null));
    this.startProgressTimer();
  }

  private handleRemoteKey(key: RemoteKey): void {
    if (this.screen.name === 'checking' || this.screen.name === 'loading') return;
    if (key === 'back') {
      this.handleBackKey();
      return;
    }

    if (this.screen.name === 'player') this.showPlayerControls();
    if (isDirectionKey(key)) {
      if (this.screen.name === 'player' && this.playerMenuVisible && (key === 'up' || key === 'down')) {
        this.movePlayerMenuFocus(key);
      } else if (this.screen.name === 'player' && this.focusedId === 'player-progress' && !this.playerMenuVisible && (key === 'left' || key === 'right')) {
        this.player.seekBy(key === 'left' ? -10000 : 30000);
      } else {
        this.moveFocus(key);
      }
      return;
    }

    if (key === 'enter') {
      this.focusController.activate(this.renderRoot, this.focusedId);
      return;
    }

    if (this.screen.name === 'detail' && (key === 'play' || key === 'playPause')) {
      this.openPlayer(this.screen.detail);
      return;
    }

    if (this.screen.name !== 'player') return;
    if (key === 'playPause') this.togglePlayback();
    if (key === 'play') {
      this.player.play();
      this.playerStatus = 'playing';
    }
    if (key === 'pause') {
      this.player.pause();
      this.playerStatus = 'paused';
    }
    if (key === 'fastForward') this.player.seekBy(30000);
    if (key === 'rewind') this.player.seekBy(-10000);
  }

  private handleBackKey(): void {
    if (this.screen.name === 'player') {
      if (this.playerMenuVisible) {
        this.playerMenuVisible = false;
        this.playerMenuStyle = '';
        this.focusedId = `player-${this.playerOptionRow}`;
      } else {
        const detail = this.screen.detail;
        this.player.stop();
        this.stopProgressTimer();
        this.focusedId = 'detail-play';
        this.screen = { name: 'detail', detail };
      }
      return;
    }
    if (this.screen.name === 'detail') {
      this.focusedId = `card-${this.cardIndex}`;
      this.screen = { name: 'home' };
      return;
    }
    if (this.screen.name === 'home') {
      this.focusedId = `nav-${this.selectedNavIndex}`;
    }
  }

  private moveFocus(key: 'up' | 'down' | 'left' | 'right'): void {
    this.setFocusId(this.focusController.move(this.renderRoot, this.focusedId, key, this.defaultFocusId()));
  }

  private setFocusId(id: string | null): void {
    this.focusedId = id;
    if (!id) return;
    if (id.startsWith('card-')) this.cardIndex = parseIntId(id, 'card-', this.cardIndex);
    if (id.startsWith('player-menu-')) this.playerMenuItemIndex = parseIntId(id, 'player-menu-', this.playerMenuItemIndex);
    const playerRow = playerRowFromFocusId(id);
    if (playerRow) this.playerOptionRow = playerRow;
  }

  private syncFocus(): void {
    const next = this.focusController.ensure(this.renderRoot, this.focusedId, this.defaultFocusId());
    if (next !== this.focusedId) {
      this.setFocusId(next);
      return;
    }
    this.focusController.focus(this.renderRoot, this.focusedId);
  }

  private syncCardBadgeMarquees(): void {
    this.renderRoot.querySelectorAll<HTMLElement>('.card-badges').forEach((badges) => {
      const track = badges.querySelector<HTMLElement>('.card-badges-track');
      if (!track) return;
      const overflow = Math.max(0, Math.ceil(track.scrollWidth - badges.clientWidth));
      const hasOverflow = overflow > 1;
      badges.dataset.overflow = hasOverflow ? 'true' : 'false';
      badges.style.setProperty('--badge-overflow', `${overflow}px`);
      badges.style.setProperty('--badge-marquee-duration', `${Math.max(5, Math.min(10, 4 + overflow / 36))}s`);
    });
  }

  private defaultFocusId(): string | null {
    if (this.screen.name === 'setup') return 'setup-server';
    if (this.screen.name === 'detail') return 'detail-play';
    if (this.screen.name === 'player') return this.playerMenuVisible ? `player-menu-${this.playerMenuItemIndex}` : `player-${this.playerOptionRow}`;
    if (this.screen.name !== 'home') return null;
    const page = this.currentPage();
    if (page === 'Library') return this.library.length ? `card-${Math.min(this.cardIndex, this.library.length - 1)}` : 'home-refresh';
    if (page === 'Folders') return this.library.length ? 'folder-0' : `nav-${this.selectedNavIndex}`;
    return this.serverEndpoints.length ? 'endpoint-0' : 'settings-server';
  }

  private isFocused(id: string): boolean {
    return this.focusedId === id;
  }

  private focusClass(id: string): string {
    return `tv-focus ${this.isFocused(id) ? 'tv-focused' : ''}`;
  }

  private activatePlayerControl(row: PlayerOptionRow): void {
    this.playerOptionRow = row;
    if (row === 'playPause') {
      this.togglePlayback();
      return;
    }
    if (row === 'progress') return;
    if (this.playerMenuVisible) {
      this.playerMenuVisible = false;
      this.playerMenuStyle = '';
    } else {
      this.playerMenuItemIndex = selectedMenuIndex(row, {
        subtitleTrackIndex: this.subtitleTrackIndex,
        audioTrackIndex: this.audioTrackIndex,
        playbackMode: this.playbackMode,
      });
      this.playerMenuStyle = this.menuStyleFor(`player-${row}`);
      this.playerMenuVisible = true;
      this.focusedId = `player-menu-${this.playerMenuItemIndex}`;
    }
  }

  private applyMenuSelection(index: number): void {
    if (this.screen.name !== 'player') return;
    this.playerMenuItemIndex = index;
    if (this.playerOptionRow === 'subtitle') {
      this.subtitleTrackIndex = index - 1;
      void this.loadSelectedSubtitle(this.screen.detail);
    }
    if (this.playerOptionRow === 'audio' && this.screen.detail.audioTracks.length) {
      this.audioTrackIndex = Math.max(0, Math.min(this.screen.detail.audioTracks.length - 1, index));
      this.restartPlayerWithCurrentOptions(this.screen.detail);
    }
    if (this.playerOptionRow === 'playback') {
      this.playbackMode = index === 0 ? 'direct' : 'transcode';
      this.restartPlayerWithCurrentOptions(this.screen.detail);
    }
    this.playerMenuVisible = false;
    this.playerMenuStyle = '';
  }

  private movePlayerMenuFocus(key: 'up' | 'down'): void {
    if (this.screen.name !== 'player') return;
    const count = playerMenuItems(this.playerOptionRow, this.screen.detail).length;
    if (!count) return;
    const next = Math.max(0, Math.min(count - 1, this.playerMenuItemIndex + (key === 'up' ? -1 : 1)));
    this.playerMenuItemIndex = next;
    this.focusedId = `player-menu-${next}`;
  }

  private menuStyleFor(focusId: string): string {
    const target = this.renderRoot.querySelector<HTMLElement>(`[data-tv-focus="${focusId}"]`);
    const rect = target?.getBoundingClientRect();
    if (!rect) return '';
    const menuWidth = Math.min(360, Math.max(280, window.innerWidth * 0.34));
    const gutter = 42;
    const left = Math.max(gutter, Math.min(rect.left, window.innerWidth - menuWidth - gutter));
    const bottom = Math.max(92, window.innerHeight - rect.top + 12);
    return `left:${left}px;bottom:${bottom}px;width:${menuWidth}px;`;
  }

  private async loadSelectedSubtitle(detail: MediaDetail): Promise<void> {
    const session = this.sessionFor();
    const track = detail.subtitleTracks[this.subtitleTrackIndex];
    const loadId = (this.subtitleLoadId += 1);
    this.textCues = [];
    this.imageCues = [];
    this.clearPgsLayer();
    this.stopPgsFrameTimer();
    if (!session || !track) {
      this.subtitleStatus = this.subtitleTrackIndex < 0 ? 'Subtitles off' : 'Subtitle unavailable';
      return;
    }
    const cacheKey = `${detail.item.id}:${track.id}`;
    try {
      this.subtitleStatus = track.isText ? 'Loading subtitles' : 'Loading PGS';
      if (track.isText) {
        const cues = this.textSubtitleCache.get(cacheKey) ?? (await this.api.fetchSubtitleCues(session, detail.item.id, track));
        if (loadId !== this.subtitleLoadId) return;
        this.textSubtitleCache.set(cacheKey, cues);
        this.textCues = cues;
        this.subtitleStatus = `${this.textCues.length} text cues`;
      } else {
        if (loadId !== this.subtitleLoadId) return;
        this.subtitleStatus = 'PGS selected';
        this.startProgressTimer();
        this.startPgsFrameTimer();
        void this.ensurePgsWindow(detail, true);
      }
    } catch (error) {
      if (loadId !== this.subtitleLoadId) return;
      this.subtitleStatus = error instanceof Error ? 'Subtitle load failed' : 'Subtitle error';
    }
  }

  private async ensurePgsWindow(detail: MediaDetail, force = false): Promise<void> {
    const session = this.sessionFor();
    const track = detail.subtitleTracks[this.subtitleTrackIndex];
    if (!session || !track || track.isText || this.pgsWindowLoading) return;
    const cacheKey = `${detail.item.id}:${track.id}`;
    const current = this.nowMs;
    const cached = this.imageSubtitleCache.get(cacheKey);
    if (!force && cached && current < cached.endMs - PGS_PREFETCH_MARGIN_MS && current >= cached.startMs - PGS_PREFETCH_MARGIN_MS) return;
    const startMs = Math.max(0, cached && current >= cached.startMs ? cached.endMs - 5000 : current - 5000);
    const endMs = Math.min(detail.item.durationMs ?? Number.POSITIVE_INFINITY, startMs + PGS_WINDOW_MS);
    this.pgsWindowLoading = true;
    this.subtitleStatus = 'Loading PGS segment';
    const loadId = this.subtitleLoadId;
    try {
      const cues = await this.api.fetchImageSubtitleCues(session, detail.item.id, track, startMs, endMs);
      if (loadId !== this.subtitleLoadId) return;
      const nextCues = cached && startMs >= cached.startMs ? mergeImageCues(cached.cues, cues) : cues;
      const nextStart = cached && startMs >= cached.startMs ? cached.startMs : startMs;
      const nextEnd = Math.max(endMs, cached?.endMs ?? 0);
      this.imageSubtitleCache.set(cacheKey, { startMs: nextStart, endMs: nextEnd, cues: nextCues });
      this.imageCues = nextCues;
      this.subtitleStatus = `PGS subtitle loaded`;
      this.preparePgsImages(nextCues);
      this.startPgsFrameTimer();
      this.renderPgsFrame(detail, this.player.currentTimeMs());
    } catch (error) {
      if (loadId !== this.subtitleLoadId) return;
      this.subtitleStatus = error instanceof Error ? 'PGS segment failed' : 'Subtitle error';
    } finally {
      this.pgsWindowLoading = false;
    }
  }

  private restartPlayerWithCurrentOptions(detail: MediaDetail): void {
    this.player.open(playbackUrlFor(detail, this.playbackMode, detail.audioTracks[this.audioTrackIndex]?.id ?? null));
    this.startProgressTimer();
  }

  private togglePlayback(): void {
    if (this.playerStatus === 'playing') {
      this.player.pause();
      this.playerStatus = 'paused';
    } else {
      this.player.play();
      this.playerStatus = 'playing';
    }
  }

  private selectNav(index: number): void {
    this.selectedNavIndex = index;
    this.cardIndex = 0;
    this.focusedId = this.defaultFocusId();
  }

  private openFolder(folder: string): void {
    this.selectedNavIndex = 0;
    this.cardIndex = this.library.findIndex((item) => folderLabel(item) === folder);
    this.focusedId = `card-${Math.max(0, this.cardIndex)}`;
  }

  private currentPage(): ClientPage {
    return navItems[this.selectedNavIndex]?.label ?? 'Library';
  }

  private pageSubtitle(page: ClientPage): string {
    if (page === 'Library') return `${this.library.length} videos from your Emby-compatible server`;
    if (page === 'Folders') return `${new Set(this.library.map(folderLabel)).size} folders from ${this.normalizedUrl()}`;
    return 'Manage server connections and app version';
  }

  private normalizedUrl(): string {
    return normalizeServerUrl(this.serverUrl);
  }

  private sessionFor(baseUrl: string = this.normalizedUrl()): EmbyAuthSession | null {
    return this.authSession?.serverUrl === normalizeServerUrl(baseUrl) ? this.authSession : loadAuthSession(baseUrl);
  }

  private persistServers(activeUrl: string, urls: string[]): void {
    const normalized = normalizedServerUrls([activeUrl, ...urls]);
    this.savedServerUrls = normalized;
    saveServerUrl(activeUrl);
    saveServerUrls(normalized);
    this.serverEndpoints = normalized.map((url) => this.serverEndpoints.find((endpoint) => endpoint.url === url) ?? { url, health: null, reachable: false });
  }

  private updateServerEndpoint(url: string, health: HealthResponse | null, reachable: boolean): void {
    const urls = normalizedServerUrls([url, ...this.savedServerUrls]);
    this.savedServerUrls = urls;
    this.serverEndpoints = urls.map((endpointUrl) =>
      endpointUrl === normalizeServerUrl(url)
        ? { url: endpointUrl, health, reachable }
        : this.serverEndpoints.find((endpoint) => endpoint.url === endpointUrl) ?? { url: endpointUrl, health: null, reachable: false },
    );
  }

  private refreshSavedServerHealth(): void {
    this.savedServerUrls.forEach((url) => {
      void this.api
        .fetchServerInfo(url)
        .then((health) => this.updateServerEndpoint(url, health, true))
        .catch(() => this.updateServerEndpoint(url, null, false));
    });
  }

  private seekFromClick(event: MouseEvent, duration: number): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    this.playerOptionRow = 'progress';
    this.player.seekTo(duration * ratio);
  }

  private startProgressTimer(): void {
    this.stopProgressTimer();
    this.progressTimer = window.setInterval(() => {
      this.nowMs = this.player.currentTimeMs();
      if (this.screen.name === 'player') void this.ensurePgsWindow(this.screen.detail);
    }, 250);
  }

  private stopProgressTimer(): void {
    if (this.progressTimer != null) window.clearInterval(this.progressTimer);
    this.progressTimer = null;
    this.stopPgsFrameTimer();
    if (this.controlsTimer != null) window.clearTimeout(this.controlsTimer);
    this.controlsTimer = null;
  }

  private startPgsFrameTimer(): void {
    if (this.pgsFrameTimer != null || !this.imageCues.length) return;
    this.pgsFrameTimer = window.setInterval(() => {
      if (this.screen.name !== 'player' || !this.imageCues.length) {
        this.stopPgsFrameTimer();
        return;
      }
      this.renderPgsFrame(this.screen.detail, this.player.currentTimeMs());
    }, 33);
  }

  private stopPgsFrameTimer(): void {
    if (this.pgsFrameTimer != null) window.clearInterval(this.pgsFrameTimer);
    this.pgsFrameTimer = null;
    this.pgsFrameKey = '';
  }

  private renderPgsFrame(detail: MediaDetail, nowMs: number): void {
    const layer = this.renderRoot.querySelector<HTMLElement>('.pgs-layer');
    if (!layer) return;
    const active = this.imageCues.filter((cue) => nowMs >= cue.startMs && nowMs < cue.endMs);
    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;
    const key = `${viewWidth}x${viewHeight}|${active.map((cue) => this.pgsCueKey(cue)).join('|')}`;
    if (key === this.pgsFrameKey) return;
    this.pgsFrameKey = key;
    if (!active.length) {
      layer.replaceChildren();
      return;
    }
    const nodes = active.map((cue) => {
      const planeWidth = cue.planeWidth || detail.videoWidth || 1920;
      const planeHeight = cue.planeHeight || detail.videoHeight || 1080;
      const scale = Math.min(viewWidth / planeWidth, viewHeight / planeHeight);
      const offsetX = (viewWidth - planeWidth * scale) / 2;
      const offsetY = (viewHeight - planeHeight * scale) / 2;
      const image = this.pgsImageFor(cue);
      image.style.left = `${offsetX + cue.x * scale}px`;
      image.style.top = `${offsetY + cue.y * scale}px`;
      image.style.width = `${cue.width * scale}px`;
      image.style.height = `${cue.height * scale}px`;
      return image;
    });
    layer.replaceChildren(...nodes);
  }

  private preparePgsImages(cues: ImageSubtitleCue[]): void {
    cues.forEach((cue) => {
      const image = this.pgsImageFor(cue);
      void image.decode?.().catch(() => undefined);
    });
  }

  private pgsImageFor(cue: ImageSubtitleCue): HTMLImageElement {
    const key = this.pgsCueKey(cue);
    const cached = this.pgsImageElements.get(key);
    if (cached) return cached;
    const image = document.createElement('img');
    image.src = cue.imageDataUrl;
    image.alt = '';
    image.decoding = 'async';
    this.pgsImageElements.set(key, image);
    return image;
  }

  private pgsCueKey(cue: ImageSubtitleCue): string {
    return `${cue.startMs}:${cue.endMs}:${cue.x}:${cue.y}:${cue.width}:${cue.height}:${cue.imageDataUrl}`;
  }

  private clearPgsLayer(): void {
    this.pgsFrameKey = '';
    this.renderRoot.querySelector<HTMLElement>('.pgs-layer')?.replaceChildren();
  }

  private showPlayerControls(): void {
    this.playerControlsVisible = true;
    this.scheduleHideControls();
  }

  private scheduleHideControls(): void {
    if (this.controlsTimer != null) window.clearTimeout(this.controlsTimer);
    if (this.playerStatus !== 'playing' || this.playerMenuVisible) return;
    this.controlsTimer = window.setTimeout(() => {
      this.playerControlsVisible = false;
    }, 3500);
  }

  private scrollFocusedIntoView(): void {
    const focused = this.focusedId ? this.renderRoot.querySelector<HTMLElement>(`[data-tv-focus="${this.focusedId}"]`) : null;
    focused?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

function mergeImageCues(existing: ImageSubtitleCue[], incoming: ImageSubtitleCue[]): ImageSubtitleCue[] {
  const keyed = new Map<string, ImageSubtitleCue>();
  [...existing, ...incoming].forEach((cue) => {
    keyed.set(`${cue.startMs}:${cue.endMs}:${cue.x}:${cue.y}:${cue.width}:${cue.height}`, cue);
  });
  return Array.from(keyed.values()).sort((a, b) => a.startMs - b.startMs || a.y - b.y || a.x - b.x);
}
