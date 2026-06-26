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
  return html`<md-filled-card
    class=${`media-card ${options.focusClass}`}
    role="button"
    tabindex="-1"
    data-tv-focus=${`card-${options.index}`}
    data-tv-focus-group="library"
    data-tv-left=${options.index % options.gridColumns === 0 ? `nav-${options.selectedNavIndex}` : nothing}
    data-focus-card=${options.index}
    @click=${options.onOpen}
  >
    <div class="poster">${metadata.posterUrl ? html`<img src=${metadata.posterUrl} alt=${title} loading="lazy" />` : icon('movie')}</div>
    <div class="media-card-body">
      <div class="card-title">${title}</div>
      <div class="card-meta">${subtitle || options.item.fileName}</div>
      <div class="card-badges">
        <div class="card-badges-track">
          ${[options.item.videoTag, options.item.hdr ? 'HDR' : null, options.item.atmos ? 'Atmos' : null, options.item.hasSubtitles ? 'Subtitles' : null]
            .filter(Boolean)
            .map((badge) => html`<md-assist-chip label=${badge}></md-assist-chip>`)}
        </div>
      </div>
    </div>
  </md-filled-card>`;
}
