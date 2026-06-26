import { html, nothing, type TemplateResult } from 'lit';

export function renderStatusPage(text: string, loading: boolean): TemplateResult {
  return html`<section class="center">
    <md-filled-card class="app-card status-card">
      ${loading ? html`<md-circular-progress indeterminate></md-circular-progress>` : nothing}
      <h1>FishPlayer</h1>
      <p class="muted">${text}</p>
    </md-filled-card>
  </section>`;
}
