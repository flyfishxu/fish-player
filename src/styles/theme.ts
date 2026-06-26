import { css } from 'lit';

export const themeStyles = css`
  :host {
    --md-sys-color-primary: #bec2ff;
    --md-sys-color-on-primary: #272b61;
    --md-sys-color-primary-container: #3d4279;
    --md-sys-color-on-primary-container: #e1e0ff;
    --md-sys-color-secondary: #c5c4dd;
    --md-sys-color-on-secondary: #2e2f42;
    --md-sys-color-secondary-container: #454659;
    --md-sys-color-on-secondary-container: #e1e0f9;
    --md-sys-color-tertiary: #e8b9d1;
    --md-sys-color-tertiary-container: #5d3f52;
    --md-sys-color-on-tertiary-container: #ffd8eb;
    --md-sys-color-surface: #121318;
    --md-sys-color-surface-dim: #101114;
    --md-sys-color-surface-container-lowest: #0b0c10;
    --md-sys-color-surface-container-low: #18191f;
    --md-sys-color-surface-container: #1d1e24;
    --md-sys-color-surface-container-high: #282930;
    --md-sys-color-surface-container-highest: #33343b;
    --md-sys-color-background: #101114;
    --md-sys-color-on-surface: #e5e1e9;
    --md-sys-color-on-surface-variant: #c8c5d0;
    --md-sys-color-outline: #92909b;
    --md-sys-color-outline-variant: #494850;
    --md-sys-color-shadow: #000;
    --md-filled-card-container-color: var(--md-sys-color-surface-container);
    --md-outlined-card-container-color: var(--md-sys-color-surface-container-low);
    --md-outlined-card-outline-color: var(--md-sys-color-outline-variant);
    --md-filled-button-container-shape: 999px;
    --md-filled-tonal-button-container-shape: 999px;
    --md-outlined-button-container-shape: 999px;
    --md-assist-chip-container-shape: 999px;
    --md-suggestion-chip-container-shape: 999px;
    --tv-safe-inline: clamp(40px, 4.6vw, 88px);
    --tv-safe-block: clamp(28px, 3.4vw, 56px);
    --motion-emphasized: cubic-bezier(0.2, 0, 0, 1);
    display: block;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    color: var(--md-sys-color-on-surface);
    background: var(--md-sys-color-background);
    font-family: Roboto, Arial, "Noto Sans CJK SC", "Microsoft YaHei", sans-serif;
  }

  * {
    box-sizing: border-box;
  }

  h1,
  h2,
  h3,
  p {
    margin: 0;
  }

  .muted,
  .page-subtitle,
  .card-meta,
  .status,
  .metadata-line {
    color: var(--md-sys-color-on-surface-variant);
  }

  .icon {
    width: 24px;
    height: 24px;
    fill: currentColor;
    flex: none;
  }
`;
