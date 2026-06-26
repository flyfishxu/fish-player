import { html, type TemplateResult } from 'lit';

export function renderEmptyState(message: string): TemplateResult {
  return html`<md-filled-card class="empty">${message}</md-filled-card>`;
}
