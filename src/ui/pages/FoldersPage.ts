import { html, type TemplateResult } from 'lit';
import type { MediaItem } from '../../shared/types';
import { folderLabel } from '../../shared/utils';
import { renderEmptyState, renderFolderRow } from '../components';

export interface FoldersPageProps {
  library: MediaItem[];
  selectedNavIndex: number;
  focusClass(id: string): string;
  openFolder(folder: string): void;
}

export function renderFoldersPage(props: FoldersPageProps): TemplateResult {
  const groups = new Map<string, MediaItem[]>();
  props.library.forEach((item) => groups.set(folderLabel(item), [...(groups.get(folderLabel(item)) ?? []), item]));
  const folders = Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  if (!folders.length) return renderEmptyState('No folders found. Add folders and scan them in the server app.');
  return html`<div class="folders" role="list">
    ${folders.map(([folder, items], index) =>
      renderFolderRow({
        folder,
        items,
        index,
        selectedNavIndex: props.selectedNavIndex,
        focusClass: props.focusClass(`folder-${index}`),
        onOpen: () => props.openFolder(folder),
      }),
    )}
  </div>`;
}
