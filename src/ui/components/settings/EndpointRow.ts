import { html, type TemplateResult } from 'lit';
import type { ServerEndpoint } from '../../../shared/types';

export function renderEndpointRow(options: {
  endpoint: ServerEndpoint;
  index: number;
  selectedNavIndex: number;
  activeUrl: string;
  focusClass: string;
  onConnect: () => void | Promise<void>;
}): TemplateResult {
  const statusLabel = options.endpoint.url === options.activeUrl ? 'Active' : options.endpoint.reachable ? 'Online' : 'Offline';
  return html`<md-list-item
    class=${`endpoint ${options.focusClass}`}
    data-tv-focus=${`endpoint-${options.index}`}
    data-tv-focus-group="settings"
    data-tv-left=${`nav-${options.selectedNavIndex}`}
    tabindex="-1"
    @click=${options.onConnect}
  >
    <div slot="headline">${options.endpoint.url}</div>
    <div slot="supporting-text">
      ${options.endpoint.health ? `${options.endpoint.health.name} · API ${options.endpoint.health.version}` : 'Not checked'}
    </div>
    <md-assist-chip slot="end" label=${statusLabel}></md-assist-chip>
  </md-list-item>`;
}
