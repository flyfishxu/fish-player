import { html, nothing, type TemplateResult } from 'lit';

export function renderStatusPage(text: string, loading: boolean): TemplateResult {
  return html`<section class="center">
    <div class="surface setup-card">
      ${loading ? html`<md-circular-progress indeterminate></md-circular-progress>` : nothing}
      <h1>FishPlayer</h1>
      <p class="muted">${text}</p>
    </div>
  </section>`;
}
