import { html, type TemplateResult } from 'lit';
import { hasAvPlay } from '../../features/player/player';
import { textFieldValue } from '../../navigation/navigation';
import type { ServerEndpoint } from '../../shared/types';
import { renderActionButton, renderEndpointRow } from '../components';

export interface SettingsPageProps {
  serverEndpoints: ServerEndpoint[];
  selectedNavIndex: number;
  draftServerUrl: string;
  draftUsername: string;
  draftPassword: string;
  settingsStatus: string;
  activeUrl: string;
  focusClass(id: string): string;
  connectSavedUrl(url: string): void | Promise<void>;
  addOrSwitchServer(): void | Promise<void>;
  logout(): void;
  setDraftServerUrl(value: string): void;
  setDraftUsername(value: string): void;
  setDraftPassword(value: string): void;
}

export function renderSettingsPage(props: SettingsPageProps): TemplateResult {
  return html`<div class="settings-layout">
    <div class="settings-column">
      <section class="surface settings-card">
        <h2>Servers</h2>
        ${props.serverEndpoints.length
          ? props.serverEndpoints.map((endpoint, index) =>
              renderEndpointRow({
                endpoint,
                index,
                selectedNavIndex: props.selectedNavIndex,
                activeUrl: props.activeUrl,
                focusClass: props.focusClass(`endpoint-${index}`),
                onConnect: () => props.connectSavedUrl(endpoint.url),
              }),
            )
          : html`<div class="empty">No saved servers.</div>`}
      </section>
      <section class="surface settings-card settings-add-card">
        <h2>Add server</h2>
        <div class="form-stack">
          <md-outlined-text-field
            id="settingsServerUrl"
            class=${props.focusClass('settings-server')}
            data-tv-focus="settings-server"
            label="Server URL"
            .value=${props.draftServerUrl}
            @input=${(event: InputEvent) => props.setDraftServerUrl(textFieldValue(event))}
          ></md-outlined-text-field>
          <md-outlined-text-field
            id="settingsUsername"
            class=${props.focusClass('settings-username')}
            data-tv-focus="settings-username"
            label="Emby username"
            .value=${props.draftUsername}
            @input=${(event: InputEvent) => props.setDraftUsername(textFieldValue(event))}
          ></md-outlined-text-field>
          <md-outlined-text-field
            id="settingsPassword"
            class=${props.focusClass('settings-password')}
            data-tv-focus="settings-password"
            label="Emby password"
            type="password"
            .value=${props.draftPassword}
            @input=${(event: InputEvent) => props.setDraftPassword(textFieldValue(event))}
          ></md-outlined-text-field>
          <div class="action-row">
            ${renderActionButton({
              focusId: 'settings-switch',
              variant: 'tonal',
              label: 'Sign in / Switch',
              iconName: null,
              className: `tv-action ${props.focusClass('settings-switch')}`,
              onClick: props.addOrSwitchServer,
            })}
            ${renderActionButton({
              focusId: 'settings-logout',
              variant: 'outlined',
              label: 'Logout',
              iconName: null,
              className: `tv-action ${props.focusClass('settings-logout')}`,
              onClick: props.logout,
            })}
          </div>
        </div>
        <div class="status">${props.settingsStatus}</div>
      </section>
    </div>
    <section class="surface settings-card">
      <h2>About</h2>
      ${infoLine('Client', 'FishPlayer TV')}
      ${infoLine('Protocol', 'Emby-compatible')}
      ${infoLine('Player', hasAvPlay() ? 'Tizen AVPlay' : 'HTML5 video fallback')}
      ${infoLine('Active URL', props.activeUrl)}
    </section>
  </div>`;
}

function infoLine(label: string, value: string): TemplateResult {
  return html`<p><strong>${label}</strong><br /><span class="muted">${value}</span></p>`;
}
