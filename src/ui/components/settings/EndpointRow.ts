import { html, nothing, type TemplateResult } from 'lit';
import { icon } from '../common/icon';
import type { ServerEndpoint } from '../../../shared/types';

export function renderEndpointRow(options: {
  endpoint: ServerEndpoint;
  index: number;
  selectedNavIndex: number;
  activeUrl: string;
  focusClass: string;
  onConnect: () => void | Promise<void>;
}): TemplateResult {
  return html`<button
    class=${`endpoint ${options.focusClass}`}
    data-tv-focus=${`endpoint-${options.index}`}
    data-tv-focus-group="settings"
    data-tv-left=${`nav-${options.selectedNavIndex}`}
    @click=${options.onConnect}
  >
    <md-elevation></md-elevation>
    <div class="endpoint-text">
      <div class="endpoint-url">${options.endpoint.url}</div>
      <div class="card-meta">
        ${options.endpoint.health ? `${options.endpoint.health.name} · API ${options.endpoint.health.version}` : 'Not checked'}
      </div>
    </div>
    <md-assist-chip label=${options.endpoint.reachable ? 'Online' : 'Offline'}></md-assist-chip>
    ${options.endpoint.url === options.activeUrl ? icon('check') : nothing}
  </button>`;
}
