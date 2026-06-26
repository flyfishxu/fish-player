import { html, type TemplateResult } from 'lit';
import { icon } from '../common/icon';
import type { MediaCastMember } from '../../../shared/types';

export function renderCastCard(member: MediaCastMember, index: number, focusClass: string): TemplateResult {
  return html`<md-filled-card class=${`cast-card ${focusClass}`} data-tv-focus=${`cast-${index}`} tabindex="-1">
    <div class="cast-photo">${member.profileUrl ? html`<img src=${member.profileUrl} alt=${member.name} loading="lazy" />` : icon('person')}</div>
    <div class="cast-body">
      <div class="cast-name">${member.name}</div>
      <div class="cast-character">${member.character}</div>
    </div>
  </md-filled-card>`;
}
