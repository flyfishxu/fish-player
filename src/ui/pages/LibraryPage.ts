import { html, type TemplateResult } from 'lit';
import type { MediaItem } from '../../shared/types';
import { renderEmptyState, renderMediaCard } from '../components';

export interface LibraryPageProps {
  library: MediaItem[];
  gridColumns: number;
  selectedNavIndex: number;
  focusClass(id: string): string;
  openCard(index: number): void | Promise<void>;
}

export function renderLibraryPage(props: LibraryPageProps): TemplateResult {
  if (!props.library.length) return renderEmptyState('No media yet. Add folders and scan them in the server app.');
  return html`<div class="library-grid" style=${`--grid-columns:${props.gridColumns}`}>
    <div class="grid-inner">
      ${props.library.map((item, index) =>
        renderMediaCard({
          item,
          index,
          gridColumns: props.gridColumns,
          selectedNavIndex: props.selectedNavIndex,
          focusClass: props.focusClass(`card-${index}`),
          onOpen: () => props.openCard(index),
        }),
      )}
    </div>
  </div>`;
}
