import { css } from 'lit';

export const tvFocusStyles = css`
  .tv-focus {
    position: relative;
    transition:
      transform 300ms var(--motion-emphasized),
      box-shadow 300ms var(--motion-emphasized),
      background-color 180ms ease,
      border-color 180ms ease;
  }

  .rail-tab:focus,
  .media-card:focus,
  .folder-row:focus,
  .endpoint:focus,
  .cast-card:focus,
  .menu-item:focus {
    outline: none;
  }

  .rail-tab.tv-focused {
    transform: translate3d(0, -1px, 0) scale(1.02);
    filter: drop-shadow(0 8px 18px rgb(0 0 0 / 28%));
  }

  .media-card.tv-focused,
  .cast-card.tv-focused {
    transform: translate3d(0, -4px, 0) scale(1.018);
    box-shadow:
      0 0 0 3px var(--md-sys-color-primary),
      0 16px 34px rgb(0 0 0 / 36%);
  }

  .folder-row.tv-focused,
  .endpoint.tv-focused {
    --md-list-item-container-color: var(--md-sys-color-surface-container-highest);
    --md-filled-card-container-color: var(--md-sys-color-surface-container-highest);
    transform: translate3d(8px, 0, 0);
    box-shadow:
      0 0 0 3px var(--md-sys-color-primary),
      0 12px 28px rgb(0 0 0 / 28%);
  }

  md-outlined-text-field.tv-focused {
    transform: translate3d(0, -2px, 0);
    --md-outlined-text-field-focus-outline-color: var(--md-sys-color-primary);
    --md-outlined-text-field-focus-outline-width: 3px;
  }

  .tv-action.tv-focused {
    --md-filled-button-container-color: var(--md-sys-color-primary-container);
    --md-filled-button-label-text-color: var(--md-sys-color-on-primary-container);
    --md-filled-button-icon-color: var(--md-sys-color-on-primary-container);
    --md-filled-tonal-button-container-color: var(--md-sys-color-primary-container);
    --md-filled-tonal-button-label-text-color: var(--md-sys-color-on-primary-container);
    --md-filled-tonal-button-icon-color: var(--md-sys-color-on-primary-container);
    --md-outlined-button-outline-color: var(--md-sys-color-primary);
    --md-outlined-button-label-text-color: var(--md-sys-color-primary);
    --md-outlined-button-icon-color: var(--md-sys-color-primary);
    --md-outlined-button-outline-width: 3px;
    box-shadow: 0 0 0 3px var(--md-sys-color-primary);
  }

  .progress-touch.tv-focused {
    background: rgb(255 255 255 / 10%);
    transform: translate3d(0, -1px, 0) scaleY(1.04);
    box-shadow:
      0 0 0 3px var(--md-sys-color-primary),
      0 8px 18px rgb(0 0 0 / 30%);
  }

  .menu-item.tv-focused {
    --md-list-item-container-color: var(--md-sys-color-secondary-container);
    --md-list-item-label-text-color: var(--md-sys-color-on-surface);
    box-shadow: inset 0 0 0 2px var(--md-sys-color-primary);
  }
`;
