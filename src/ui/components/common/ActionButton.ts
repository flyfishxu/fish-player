import { html, nothing, type TemplateResult } from 'lit';
import { icon, type IconName } from './icon';

export function renderActionButton(options: {
  focusId: string;
  focusGroup?: string;
  tvUp?: string;
  tvDown?: string;
  tvLeft?: string;
  tvRight?: string;
  variant: 'filled' | 'tonal' | 'outlined';
  label: string;
  iconName: IconName | null;
  className: string;
  onClick: () => void | Promise<void>;
}): TemplateResult {
  const content = html`${options.iconName ? icon(options.iconName, 'icon') : nothing}${options.label}`;
  if (options.variant === 'filled') {
    return html`<md-filled-button
      class=${options.className}
      data-tv-focus=${options.focusId}
      data-tv-focus-group=${options.focusGroup ?? nothing}
      data-tv-up=${options.tvUp ?? nothing}
      data-tv-down=${options.tvDown ?? nothing}
      data-tv-left=${options.tvLeft ?? nothing}
      data-tv-right=${options.tvRight ?? nothing}
      @click=${options.onClick}
      >${content}</md-filled-button
    >`;
  }
  if (options.variant === 'outlined') {
    return html`<md-outlined-button
      class=${options.className}
      data-tv-focus=${options.focusId}
      data-tv-focus-group=${options.focusGroup ?? nothing}
      data-tv-up=${options.tvUp ?? nothing}
      data-tv-down=${options.tvDown ?? nothing}
      data-tv-left=${options.tvLeft ?? nothing}
      data-tv-right=${options.tvRight ?? nothing}
      @click=${options.onClick}
      >${content}</md-outlined-button
    >`;
  }
  return html`<md-filled-tonal-button
    class=${options.className}
    data-tv-focus=${options.focusId}
    data-tv-focus-group=${options.focusGroup ?? nothing}
    data-tv-up=${options.tvUp ?? nothing}
    data-tv-down=${options.tvDown ?? nothing}
    data-tv-left=${options.tvLeft ?? nothing}
    data-tv-right=${options.tvRight ?? nothing}
    @click=${options.onClick}
    >${content}</md-filled-tonal-button
  >`;
}
