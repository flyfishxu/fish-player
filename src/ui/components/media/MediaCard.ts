import { html, nothing, type TemplateResult } from 'lit';
import { icon } from '../common/icon';
import type { MediaItem } from '../../../shared/types';
import { oneDecimal } from '../../../shared/utils';

export function renderMediaCard(options: {
  item: MediaItem;
  index: number;
  gridColumns: number;
  selectedNavIndex: number;
  focusClass: string;
  onOpen: () => void | Promise<void>;
}): TemplateResult {
  const metadata = options.item.metadata;
  const title = metadata.displayTitle || options.item.title;
  const subtitle = [metadata.year?.toString(), metadata.rating ? `TMDb ${oneDecimal(metadata.rating)}` : '', metadata.genres[0] ?? '']
    .filter(Boolean)
    .join('  ');
  return html`<button
    class=${`media-card ${options.focusClass}`}
    data-tv-focus=${`card-${options.index}`}
    data-tv-focus-group="library"
    data-tv-left=${options.index % options.gridColumns === 0 ? `nav-${options.selectedNavIndex}` : nothing}
    data-focus-card=${options.index}
    @click=${options.onOpen}
  >
    <md-elevation></md-elevation>
    <div class="poster">${metadata.posterUrl ? html`<img src=${metadata.posterUrl} alt=${title} loading="lazy" />` : icon('movie')}</div>
    <div class="media-card-body">
      <div class="card-title">${title}</div>
      <div class="card-meta">${subtitle || options.item.fileName}</div>
      <div class="badges card-badges">
        <div class="card-badges-track">
        ${[options.item.videoTag, options.item.hdr ? 'HDR10+' : null, options.item.atmos ? 'Atmos' : null, options.item.hasSubtitles ? 'Subtitle' : null]
          .filter(Boolean)
          .map((badge) => html`<md-assist-chip label=${badge}></md-assist-chip>`)}
        </div>
      </div>
    </div>
  </button>`;
}
