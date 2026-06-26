import { css } from 'lit';

export const componentStyles = css`
  .app-card {
    display: block;
    padding: 24px;
  }

  .setup-card {
    display: grid;
    gap: 18px;
  }

  .status-card {
    display: grid;
    min-width: 360px;
    gap: 16px;
    justify-items: start;
  }

  .status-card h1 {
    font-size: 34px;
    line-height: 1.12;
    font-weight: 500;
  }

  .section-title {
    margin-bottom: 18px;
    font-size: 24px;
    line-height: 1.24;
    font-weight: 500;
  }

  .rail-tab {
    width: 96px;
    min-height: 76px;
    color: var(--md-sys-color-on-surface-variant);
    --md-navigation-tab-active-icon-color: var(--md-sys-color-primary);
    --md-navigation-tab-active-label-text-color: var(--md-sys-color-primary);
    --md-navigation-tab-active-indicator-color: var(--md-sys-color-primary-container);
    --md-navigation-tab-inactive-icon-color: var(--md-sys-color-on-surface-variant);
    --md-navigation-tab-inactive-label-text-color: var(--md-sys-color-on-surface-variant);
  }

  .rail-tab[active] {
    color: var(--md-sys-color-primary);
  }

  .rail-tab .icon {
    width: 26px;
    height: 26px;
  }

  .media-card {
    display: block;
    min-width: 0;
    overflow: hidden;
    color: inherit;
    cursor: pointer;
    --md-filled-card-container-color: var(--md-sys-color-surface-container-high);
  }

  .poster {
    display: grid;
    width: 100%;
    aspect-ratio: 2 / 3;
    place-items: center;
    overflow: hidden;
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
  }

  .poster img,
  .detail-poster img,
  .cast-photo img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }

  .media-card-body {
    display: grid;
    gap: 6px;
    padding: 12px 14px 14px;
  }

  .card-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 17px;
    font-weight: 500;
    line-height: 1.32;
  }

  .card-meta {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    line-height: 1.35;
  }

  .card-badges {
    position: relative;
    display: block;
    min-width: 0;
    margin-top: 2px;
    overflow: hidden;
  }

  .card-badges[data-overflow="true"] {
    -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 10px, #000 calc(100% - 18px), transparent 100%);
    mask-image: linear-gradient(90deg, transparent 0, #000 10px, #000 calc(100% - 18px), transparent 100%);
  }

  .card-badges-track {
    display: flex;
    width: max-content;
    max-width: none;
    min-width: 100%;
    flex-wrap: nowrap;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    transform: translateX(0);
    will-change: transform;
  }

  .media-card.tv-focused .card-badges[data-overflow="true"] .card-badges-track {
    animation: card-badges-pan var(--badge-marquee-duration, 6s) ease-in-out 360ms infinite alternate;
  }

  .card-badges md-assist-chip {
    --md-assist-chip-label-text-size: 13px;
    --md-assist-chip-container-height: 30px;
  }

  @keyframes card-badges-pan {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(calc(-1 * var(--badge-overflow, 0px)));
    }
  }

  .detail-poster {
    width: 100%;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: var(--md-filled-card-container-shape, 12px);
    background: var(--md-sys-color-primary-container);
    box-shadow: 0 20px 48px rgb(0 0 0 / 34%);
  }

  .detail-tags {
    margin-bottom: 12px;
  }

  .detail-title {
    max-width: 920px;
    color: var(--md-sys-color-on-surface);
    font-size: clamp(40px, 4.1vw, 64px);
    line-height: 1.04;
    font-weight: 600;
    letter-spacing: 0;
  }

  .detail-overview {
    max-width: 900px;
    margin: 20px 0 28px;
    color: var(--md-sys-color-on-surface);
    font-size: clamp(19px, 1.55vw, 24px);
    line-height: 1.42;
  }

  .detail-actions,
  .action-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
  }

  .metadata-block {
    display: grid;
    gap: 5px;
    margin-top: 16px;
    font-size: 15px;
    line-height: 1.35;
  }

  .cast-heading {
    margin-bottom: 14px;
    color: var(--md-sys-color-on-surface);
    font-size: 26px;
    line-height: 1.2;
    font-weight: 500;
  }

  .cast-row {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 3px 3px 18px;
    scroll-behavior: smooth;
    scrollbar-width: none;
  }

  .cast-row::-webkit-scrollbar {
    display: none;
  }

  .cast-card {
    display: block;
    flex: 0 0 132px;
    min-height: 260px;
    overflow: hidden;
    --md-filled-card-container-color: var(--md-sys-color-surface-container);
  }

  .cast-photo {
    display: grid;
    aspect-ratio: 3 / 4;
    place-items: center;
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface-variant);
  }

  .cast-body {
    display: grid;
    gap: 6px;
    padding: 12px;
  }

  .cast-name,
  .cast-character {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
  }

  .cast-name {
    -webkit-line-clamp: 2;
    font-size: 16px;
    line-height: 1.24;
    font-weight: 600;
  }

  .cast-character {
    -webkit-line-clamp: 2;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 14px;
    line-height: 1.25;
  }

  .settings-card {
    display: block;
    padding: 24px;
  }

  .form-stack {
    display: grid;
    gap: 16px;
  }

  md-outlined-text-field {
    width: 100%;
  }

  .folder-row {
    display: block;
    width: 100%;
    --md-filled-card-container-color: var(--md-sys-color-surface-container);
  }

  .folder-content {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 18px;
    align-items: center;
    min-height: 86px;
    padding: 18px 20px;
  }

  .folder-copy {
    min-width: 0;
  }

  .folder-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 18px;
    line-height: 1.35;
    font-weight: 500;
  }

  .folder-supporting {
    overflow: hidden;
    margin-top: 4px;
    color: var(--md-sys-color-on-surface-variant);
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    line-height: 1.35;
  }

  .endpoint {
    border-radius: var(--md-filled-card-container-shape, 12px);
    --md-list-item-container-color: var(--md-sys-color-surface-container);
  }

  .folder-icon {
    display: grid;
    width: 42px;
    height: 42px;
    place-items: center;
    border-radius: var(--md-filled-card-container-shape, 12px);
    color: var(--md-sys-color-on-primary-container);
    background: var(--md-sys-color-primary-container);
  }

  .settings-add-card .status {
    margin-top: 16px;
    line-height: 1.4;
  }

  .info-list {
    display: grid;
    gap: 18px;
  }

  .info-line {
    display: grid;
    gap: 4px;
    line-height: 1.35;
  }

  .tv-action {
    min-width: 132px;
  }

  .tv-action .icon {
    width: 22px;
    height: 22px;
  }

  .empty {
    display: grid;
    min-height: 280px;
    place-items: center;
    padding: 32px;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 19px;
    line-height: 1.4;
    text-align: center;
  }

  .menu {
    position: absolute;
    z-index: 4;
    --md-list-container-color: var(--md-sys-color-surface-container-high);
    max-height: 420px;
    overflow: hidden auto;
    border-radius: var(--md-filled-card-container-shape, 12px);
    box-shadow: 0 20px 54px rgb(0 0 0 / 46%);
  }
`;
