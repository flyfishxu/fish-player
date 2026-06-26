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
  return html`<md-list-item
    class=${`folder-row ${options.focusClass}`}
    data-tv-focus=${`folder-${options.index}`}
    data-tv-focus-group="folders"
    data-tv-left=${`nav-${options.selectedNavIndex}`}
    tabindex="-1"
    @click=${options.onOpen}
  >
    <span slot="start" class="folder-icon">${icon('folder')}</span>
    <div slot="headline">${options.folder}</div>
    <div slot="supporting-text">${options.items.length} files · ${options.items[0]?.fileName ?? ''}</div>
    <md-assist-chip slot="end" label=${`${options.items.length}`}></md-assist-chip>
  </md-list-item>`;
}
