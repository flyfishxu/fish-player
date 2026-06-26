import { html, nothing, type TemplateResult } from 'lit';
import { navItems } from '../../app/config';
import type { ClientPage, MediaItem, ServerEndpoint } from '../../shared/types';
import { icon } from '../components/common/icon';
import { renderActionButton } from '../components';
import { renderFoldersPage } from './FoldersPage';
import { renderLibraryPage } from './LibraryPage';
import { renderSettingsPage } from './SettingsPage';

export interface HomePageProps {
  page: ClientPage;
  subtitle: string;
  selectedNavIndex: number;
  library: MediaItem[];
  gridColumns: number;
  serverEndpoints: ServerEndpoint[];
  draftServerUrl: string;
  draftUsername: string;
  draftPassword: string;
  settingsStatus: string;
  activeUrl: string;
  focusClass(id: string): string;
  selectNav(index: number): void;
  refresh(): void | Promise<void>;
  openCard(index: number): void | Promise<void>;
  openFolder(folder: string): void;
  connectSavedUrl(url: string): void | Promise<void>;
  addOrSwitchServer(): void | Promise<void>;
  logout(): void;
  setDraftServerUrl(value: string): void;
  setDraftUsername(value: string): void;
  setDraftPassword(value: string): void;
}

export function renderHomePage(props: HomePageProps): TemplateResult {
  return html`<section class="home">
    ${renderRail(props)}
    <section class="content">
      <div class="topbar">
        <div class="topbar-text">
          <h1 class="page-title">${props.page}</h1>
          <div class="page-subtitle">${props.subtitle}</div>
        </div>
        ${props.page !== 'Settings'
          ? renderActionButton({
              focusId: 'home-refresh',
              variant: 'tonal',
              label: 'Refresh',
              iconName: 'refresh',
              className: `tv-action ${props.focusClass('home-refresh')}`,
              onClick: props.refresh,
            })
          : nothing}
      </div>
      ${props.page === 'Library'
        ? renderLibraryPage({
            library: props.library,
            gridColumns: props.gridColumns,
            selectedNavIndex: props.selectedNavIndex,
            focusClass: props.focusClass,
            openCard: props.openCard,
          })
        : props.page === 'Folders'
          ? renderFoldersPage({
              library: props.library,
              selectedNavIndex: props.selectedNavIndex,
              focusClass: props.focusClass,
              openFolder: props.openFolder,
            })
          : renderSettingsPage({
              serverEndpoints: props.serverEndpoints,
              selectedNavIndex: props.selectedNavIndex,
              draftServerUrl: props.draftServerUrl,
              draftUsername: props.draftUsername,
              draftPassword: props.draftPassword,
              settingsStatus: props.settingsStatus,
              activeUrl: props.activeUrl,
              focusClass: props.focusClass,
              connectSavedUrl: props.connectSavedUrl,
              addOrSwitchServer: props.addOrSwitchServer,
              logout: props.logout,
              setDraftServerUrl: props.setDraftServerUrl,
              setDraftUsername: props.setDraftUsername,
              setDraftPassword: props.setDraftPassword,
            })}
    </section>
  </section>`;
}

function renderRail(props: HomePageProps): TemplateResult {
  return html`<nav class="rail">
    ${navItems.map(
      (item, index) => html`<md-navigation-tab
        class=${`rail-tab ${props.focusClass(`nav-${index}`)}`}
        ?active=${props.selectedNavIndex === index}
        label=${item.label}
        data-tv-focus=${`nav-${index}`}
        data-tv-focus-group="rail"
        aria-label=${item.label}
        @click=${() => props.selectNav(index)}
      >
        ${icon(item.icon, 'inactive-icon')} ${icon(item.icon, 'active-icon')}
      </md-navigation-tab>`,
    )}
  </nav>`;
}
