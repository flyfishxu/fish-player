import { html, type TemplateResult } from 'lit';
import { renderActionButton } from '../components';
import { textFieldValue } from '../../navigation/navigation';

export interface SetupPageProps {
  serverUrl: string;
  draftUsername: string;
  draftPassword: string;
  statusText: string;
  focusClass(id: string): string;
  setServerUrl(value: string): void;
  setDraftServerUrl(value: string): void;
  setDraftUsername(value: string): void;
  setDraftPassword(value: string): void;
  connect(): void | Promise<void>;
}

export function renderSetupPage(props: SetupPageProps): TemplateResult {
  return html`<section class="center">
    <div class="setup">
      <div class="brand">
        <h1>FishPlayer</h1>
        <p>Connect to an Emby server or the local FishPlayer server.</p>
      </div>
      <md-filled-card class="app-card setup-card">
        <h2 class="section-title">Server</h2>
        <md-outlined-text-field
          id="setupServerUrl"
          class=${props.focusClass('setup-server')}
          data-tv-focus="setup-server"
          label="Server URL"
          .value=${props.serverUrl}
          @input=${(event: InputEvent) => {
            const value = textFieldValue(event);
            props.setServerUrl(value);
            props.setDraftServerUrl(value);
          }}
        ></md-outlined-text-field>
        <md-outlined-text-field
          id="setupUsername"
          class=${props.focusClass('setup-username')}
          data-tv-focus="setup-username"
          label="Emby username"
          .value=${props.draftUsername}
          @input=${(event: InputEvent) => props.setDraftUsername(textFieldValue(event))}
        ></md-outlined-text-field>
        <md-outlined-text-field
          id="setupPassword"
          class=${props.focusClass('setup-password')}
          data-tv-focus="setup-password"
          label="Emby password"
          type="password"
          .value=${props.draftPassword}
          @input=${(event: InputEvent) => props.setDraftPassword(textFieldValue(event))}
        ></md-outlined-text-field>
        ${renderActionButton({
          focusId: 'setup-connect',
          variant: 'filled',
          label: 'Sign in',
          iconName: null,
          className: `tv-action ${props.focusClass('setup-connect')}`,
          onClick: props.connect,
        })}
        <div class="status">${props.statusText}</div>
      </md-filled-card>
    </div>
  </section>`;
}
