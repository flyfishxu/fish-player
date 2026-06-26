import { html, nothing, type TemplateResult } from 'lit';
import type { MediaDetail } from '../../shared/types';
import { folderLabel, oneDecimal } from '../../shared/utils';
import { icon } from '../components/common/icon';
import { renderActionButton, renderCastCard } from '../components';

export interface DetailPageProps {
  detail: MediaDetail;
  focusClass(id: string): string;
  play(): void;
  back(): void;
}

export function renderDetailPage(props: DetailPageProps): TemplateResult {
  const { detail } = props;
  const metadata = detail.metadata;
  const title = metadata.displayTitle || detail.item.title;
  return html`<section class="detail">
    <div class="backdrop" style=${metadata.backdropUrl ? `background-image:url("${metadata.backdropUrl}")` : ''}></div>
    <div class="detail-content">
      <div class="detail-main">
        <div class="detail-poster">${metadata.posterUrl ? html`<img src=${metadata.posterUrl} alt=${title} />` : icon('movie')}</div>
        <div>
          <md-chip-set class="badges detail-tags">
            ${[
              metadata.year?.toString(),
              metadata.runtimeMinutes ? `${metadata.runtimeMinutes}m` : null,
              metadata.rating ? `TMDb ${oneDecimal(metadata.rating)}` : null,
              ...metadata.genres.slice(0, 2),
              detail.item.videoTag,
              detail.item.hdr ? 'HDR' : null,
              detail.item.atmos ? 'Atmos' : null,
            ]
              .filter(Boolean)
              .map((badge) => html`<md-suggestion-chip label=${badge}></md-suggestion-chip>`)}
          </md-chip-set>
          <h1 class="detail-title">${title}</h1>
          ${metadata.tagline ? html`<div class="muted">${metadata.tagline}</div>` : nothing}
          <div class="detail-overview">${metadata.overview || detail.item.fileName}</div>
          <div class="detail-actions">
            ${renderActionButton({
              focusId: 'detail-play',
              variant: 'tonal',
              label: 'Play',
              iconName: 'play',
              className: `tv-action ${props.focusClass('detail-play')}`,
              onClick: props.play,
            })}
            ${renderActionButton({
              focusId: 'detail-back',
              variant: 'tonal',
              label: 'Back',
              iconName: 'back',
              className: `tv-action ${props.focusClass('detail-back')}`,
              onClick: props.back,
            })}
          </div>
          <div class="metadata-line">Genres: ${metadata.genres.join(', ') || 'Unknown'}</div>
          <div class="metadata-line">Studios: ${metadata.studios.slice(0, 3).join(', ') || 'Unknown'}</div>
          <div class="metadata-line">${folderLabel(detail.item)} · ${metadata.source.toUpperCase()}</div>
        </div>
      </div>
      <section class="cast-section">
        <h2 class="cast-heading">Cast</h2>
        <div class="cast-row">${metadata.cast.slice(0, 12).map((member, index) => renderCastCard(member, index, props.focusClass(`cast-${index}`)))}</div>
      </section>
    </div>
  </section>`;
}
