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
  return html`<button
    class=${`folder-row ${options.focusClass}`}
    data-tv-focus=${`folder-${options.index}`}
    data-tv-focus-group="folders"
    data-tv-left=${`nav-${options.selectedNavIndex}`}
    @click=${options.onOpen}
  >
    <md-elevation></md-elevation>
    <div class="folder-icon">${icon('folder')}</div>
    <div class="endpoint-text">
      <div class="folder-title">${options.folder}</div>
      <div class="card-meta">${options.items.length} files</div>
      <div class="folder-files">${options.items.slice(0, 2).map((item) => html`<div class="folder-file">${item.fileName}</div>`)}</div>
    </div>
    <md-assist-chip label=${`${options.items.length}`}></md-assist-chip>
  </button>`;
}
