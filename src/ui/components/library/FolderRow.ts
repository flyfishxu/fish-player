import { html, type TemplateResult } from 'lit';
import { icon } from '../common/icon';
import type { MediaItem } from '../../../shared/types';

export function renderFolderRow(options: {
  folder: string;
  items: MediaItem[];
  index: number;
  selectedNavIndex: number;
  focusClass: string;
  onOpen: () => void;
}): TemplateResult {
  return html`<md-filled-card
    class=${`folder-row ${options.focusClass}`}
    role="button"
    data-tv-focus=${`folder-${options.index}`}
    data-tv-focus-group="folders"
    data-tv-left=${`nav-${options.selectedNavIndex}`}
    tabindex="-1"
    @click=${options.onOpen}
  >
    <div class="folder-content">
      <span class="folder-icon">${icon('folder')}</span>
      <div class="folder-copy">
        <div class="folder-title">${options.folder}</div>
        <div class="folder-supporting">${options.items.length} files · ${options.items[0]?.fileName ?? ''}</div>
      </div>
      <md-assist-chip label=${`${options.items.length}`}></md-assist-chip>
    </div>
  </md-filled-card>`;
}
