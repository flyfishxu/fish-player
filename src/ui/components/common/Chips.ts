import { html, nothing, type TemplateResult } from 'lit';

export function renderAssistChips(labels: Array<string | null | undefined>, className = ''): TemplateResult {
  const visibleLabels = labels.filter((label): label is string => Boolean(label));
  if (!visibleLabels.length) return html`${nothing}`;
  return html`<md-chip-set class=${className}>
    ${visibleLabels.map((label) => html`<md-assist-chip label=${label}></md-assist-chip>`)}
  </md-chip-set>`;
}

export function renderSuggestionChips(labels: Array<string | null | undefined>, className = ''): TemplateResult {
  const visibleLabels = labels.filter((label): label is string => Boolean(label));
  if (!visibleLabels.length) return html`${nothing}`;
  return html`<md-chip-set class=${className}>
    ${visibleLabels.map((label) => html`<md-suggestion-chip label=${label}></md-suggestion-chip>`)}
  </md-chip-set>`;
}
