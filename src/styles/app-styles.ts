import { css } from 'lit';

export const appStyles = css`
    :host {
      --md-sys-color-primary: #b8c7ff;
      --md-sys-color-on-primary: #1f2f60;
      --md-sys-color-primary-container: #354478;
      --md-sys-color-on-primary-container: #dbe1ff;
      --md-sys-color-secondary: #bfc6dc;
      --md-sys-color-secondary-container: #3f4759;
      --md-sys-color-on-secondary-container: #dbe1f9;
      --md-sys-color-tertiary: #dfc0cf;
      --md-sys-color-surface: #121318;
      --md-sys-color-surface-container: #1c1d22;
      --md-sys-color-surface-container-high: #26272d;
      --md-sys-color-surface-container-highest: #313238;
      --md-sys-color-background: #101114;
      --md-sys-color-on-surface: #e3e2e8;
      --md-sys-color-on-surface-variant: #c7c5d0;
      --md-sys-color-outline: #92909a;
      --md-sys-color-outline-variant: #47464f;
      --focus-ring: #dbe1ff;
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

    .shell {
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background: var(--md-sys-color-background);
    }

    .shell.player {
      background: transparent;
    }

    .center {
      display: flex;
      width: 100%;
      height: 100%;
      align-items: center;
      justify-content: center;
      padding: 56px;
    }

    .setup {
      display: grid;
      grid-template-columns: minmax(360px, 1fr) minmax(420px, 560px);
      gap: 56px;
      width: min(1180px, 92vw);
      align-items: center;
    }

    .brand h1,
    .page-title,
    .detail-title {
      margin: 0;
      letter-spacing: 0;
    }

    .brand h1 {
      font-size: 48px;
      line-height: 1.08;
      font-weight: 600;
    }

    .brand p,
    .page-subtitle,
    .muted {
      color: var(--md-sys-color-on-surface-variant);
    }

    .surface {
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: 8px;
      background: var(--md-sys-color-surface-container);
      box-shadow: 0 18px 50px rgb(0 0 0 / 32%);
    }

    .setup-card {
      display: grid;
      gap: 18px;
      padding: 28px;
    }

    md-outlined-text-field {
      width: 100%;
      --md-outlined-text-field-container-shape: 8px;
    }

    md-outlined-text-field.tv-focused {
      transform: translate3d(0, -2px, 0) scale(1.01);
      --md-outlined-text-field-focus-outline-color: var(--focus-ring);
      --md-outlined-text-field-focus-outline-width: 3px;
    }

    .home {
      display: grid;
      width: 100%;
      height: 100%;
      grid-template-columns: 112px 1fr;
    }

    .rail {
      display: flex;
      flex-direction: column;
      gap: 10px;
      align-items: center;
      padding: 24px 10px;
      background: var(--md-sys-color-surface);
      border-right: 1px solid var(--md-sys-color-outline-variant);
    }

    .rail-item {
      display: grid;
      width: 88px;
      min-height: 72px;
      place-items: center;
      gap: 6px;
      padding: 10px 6px;
      border: 0;
      border-radius: 8px;
      color: var(--md-sys-color-on-surface-variant);
      background: transparent;
      font: inherit;
      transition:
        transform 360ms var(--motion-emphasized),
        background-color 220ms ease,
        color 220ms ease,
        box-shadow 360ms var(--motion-emphasized);
    }

    .rail-item:focus,
    .media-card:focus,
    .folder-row:focus,
    .endpoint:focus,
    .menu-item:focus {
      outline: none;
    }

    .rail-item.selected {
      color: var(--md-sys-color-primary);
      background: color-mix(in srgb, var(--md-sys-color-primary-container) 45%, transparent);
    }

    .tv-focus {
      position: relative;
      transition:
        transform 360ms var(--motion-emphasized),
        box-shadow 360ms var(--motion-emphasized),
        background-color 220ms ease,
        border-color 220ms ease;
    }

    .rail-item.tv-focused {
      outline: none;
      color: var(--md-sys-color-on-primary-container);
      background: var(--md-sys-color-primary-container);
      transform: translate3d(0, -2px, 0) scale(1.015);
      box-shadow: 0 10px 22px rgb(0 0 0 / 24%);
    }

    .icon {
      width: 26px;
      height: 26px;
      fill: currentColor;
      flex: none;
    }

    .content {
      min-width: 0;
      height: 100%;
      padding: 32px;
      overflow: hidden;
    }

    .topbar {
      display: flex;
      align-items: center;
      gap: 24px;
      margin-bottom: 24px;
    }

    .topbar-text {
      flex: 1;
      min-width: 0;
    }

    .page-title {
      font-size: 40px;
      line-height: 1.12;
      font-weight: 500;
    }

    .page-subtitle {
      margin-top: 6px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 18px;
    }

    .library-grid {
      height: calc(100vh - 146px);
      overflow: hidden auto;
      padding: 22px 20px 56px;
      scroll-behavior: smooth;
    }

    .grid-inner {
      display: grid;
      grid-template-columns: repeat(var(--grid-columns, 4), minmax(0, 1fr));
      gap: 24px;
    }

    .media-card {
      position: relative;
      min-width: 0;
      min-height: 0;
      padding: 0;
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: 8px;
      background: var(--md-sys-color-surface-container-high);
      color: inherit;
      text-align: left;
      font: inherit;
      overflow: hidden;
      --md-elevation-level: 1;
    }

    .media-card md-elevation,
    .folder-row md-elevation,
    .endpoint md-elevation {
      border-radius: inherit;
      transition: --md-elevation-level 280ms var(--motion-emphasized);
      pointer-events: none;
    }

    .media-card.tv-focused,
    .folder-row.tv-focused,
    .endpoint.tv-focused {
      border-color: color-mix(in srgb, var(--md-sys-color-primary) 40%, var(--md-sys-color-outline-variant));
      background: var(--md-sys-color-surface-container-highest);
      --md-elevation-level: 3;
    }

    .media-card.tv-focused {
      transform: translate3d(0, -3px, 0) scale(1.012);
      box-shadow:
        0 0 0 3px var(--md-sys-color-primary),
        0 12px 28px rgb(0 0 0 / 34%);
    }

    .folder-row.tv-focused,
    .endpoint.tv-focused {
      transform: translate3d(8px, 0, 0) scale(1.006);
    }

    .poster {
      display: grid;
      width: 100%;
      aspect-ratio: 2 / 3;
      place-items: center;
      margin: 0;
      overflow: hidden;
      border-radius: 8px 8px 0 0;
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
    }

    .poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .media-card-body {
      padding: 12px 14px 14px;
    }

    .card-title,
    .folder-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 17px;
      font-weight: 500;
      line-height: 1.35;
    }

    .card-meta,
    .folder-file,
    .status {
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--md-sys-color-on-surface-variant);
    }

    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 10px;
      max-width: 100%;
      overflow: hidden;
    }

    .card-badges {
      max-height: 60px;
    }

    .badges md-assist-chip {
      max-width: 100%;
      flex: 0 1 auto;
      min-width: 0;
      --md-assist-chip-container-height: 28px;
      --md-assist-chip-label-text-size: 12px;
    }

    .detail-tags {
      margin-top: 0;
    }

    .detail-tags md-suggestion-chip {
      --md-suggestion-chip-container-height: 32px;
      --md-suggestion-chip-container-shape: 8px;
      --md-suggestion-chip-label-text-size: 14px;
    }

    .folders,
    .settings-layout {
      height: calc(100vh - 146px);
      overflow: hidden auto;
      padding: 14px 18px 48px 18px;
    }

    .folders {
      --md-list-container-color: transparent;
      display: block;
    }

    .settings-card {
      padding: 18px;
    }

    .folder-row {
      position: relative;
      display: grid;
      grid-template-columns: 64px minmax(0, 1fr) auto;
      gap: 18px;
      align-items: center;
      min-height: 104px;
      margin: 0 0 18px;
      padding: 18px 20px;
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: 8px;
      background: var(--md-sys-color-surface-container-high);
      color: inherit;
      text-align: left;
      font: inherit;
      overflow: hidden;
      --md-elevation-level: 1;
    }

    .folder-icon {
      display: grid;
      width: 56px;
      height: 56px;
      place-items: center;
      border-radius: 8px;
      color: var(--md-sys-color-on-primary-container);
      background: var(--md-sys-color-primary-container);
    }

    .folder-files {
      display: grid;
      gap: 3px;
      min-width: 0;
      margin-top: 4px;
    }

    .settings-layout {
      display: grid;
      grid-template-columns: minmax(420px, 1.15fr) minmax(320px, 0.85fr);
      gap: 20px;
    }

    .settings-column {
      display: grid;
      align-content: start;
      gap: 16px;
    }

    .form-stack {
      display: grid;
      gap: 16px;
      margin-top: 14px;
    }

    .endpoint {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      min-height: 82px;
      margin-top: 12px;
      padding: 16px;
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: 8px;
      background: var(--md-sys-color-surface-container-high);
      color: inherit;
      text-align: left;
      font: inherit;
      overflow: hidden;
      --md-elevation-level: 1;
    }

    .endpoint-text {
      min-width: 0;
      flex: 1;
    }

    .endpoint-url {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 500;
    }

    .action-row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }

    .tv-action {
      --md-filled-button-container-height: 56px;
      --md-filled-tonal-button-container-height: 56px;
      --md-outlined-button-container-height: 56px;
      --md-filled-button-container-shape: 999px;
      --md-filled-tonal-button-container-shape: 999px;
      --md-outlined-button-container-shape: 999px;
      --md-filled-button-label-text-size: 16px;
      --md-filled-tonal-button-label-text-size: 16px;
      --md-outlined-button-label-text-size: 16px;
      --md-filled-button-icon-size: 24px;
      --md-filled-tonal-button-icon-size: 24px;
      --md-outlined-button-icon-size: 24px;
      min-width: 132px;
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

    .tv-action .icon {
      width: 24px;
      height: 24px;
    }

    .detail {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #07080b;
    }

    .backdrop {
      position: absolute;
      inset: 0;
      background-position: center;
      background-size: cover;
      opacity: 0.28;
      filter: saturate(0.9);
    }

    .detail::after {
      position: absolute;
      inset: 0;
      content: "";
      background: linear-gradient(90deg, #07080b 0%, rgb(7 8 11 / 86%) 34%, rgb(7 8 11 / 66%) 100%),
        linear-gradient(0deg, rgb(0 0 0 / 72%), transparent 42%);
    }

    .detail-content {
      position: relative;
      z-index: 1;
      display: grid;
      height: 100%;
      grid-template-rows: 1fr auto;
      gap: 24px;
      padding: 48px 72px 42px;
    }

    .detail-main {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
      gap: 44px;
      align-items: center;
    }

    .detail-poster {
      width: 280px;
      aspect-ratio: 2 / 3;
      border-radius: 8px;
      overflow: hidden;
      background: var(--md-sys-color-primary-container);
    }

    .detail-poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .detail-title {
      max-width: 980px;
      font-size: 56px;
      line-height: 1.04;
      font-weight: 600;
      color: #fff;
    }

    .detail-overview {
      max-width: 960px;
      margin: 20px 0 26px;
      color: rgb(255 255 255 / 84%);
      font-size: 21px;
      line-height: 1.45;
    }

    .detail-actions {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .metadata-line {
      margin-top: 8px;
      color: rgb(255 255 255 / 62%);
    }

    .cast-row {
      display: flex;
      gap: 18px;
      overflow-x: auto;
      overflow-y: hidden;
      padding: 12px 8px 18px;
      scroll-behavior: smooth;
      scrollbar-width: none;
    }

    .cast-row::-webkit-scrollbar {
      display: none;
    }

    .cast-section {
      min-width: 0;
    }

    .cast-heading {
      margin: 0 0 12px;
      color: #fff;
      font-size: 30px;
      line-height: 1.2;
      font-weight: 600;
    }

    .cast-card {
      position: relative;
      flex: 0 0 124px;
      min-height: 270px;
      padding: 10px;
      border: 1px solid rgb(255 255 255 / 16%);
      border-radius: 18px;
      background: var(--md-sys-color-surface-container);
      overflow: hidden;
    }

    .cast-card.tv-focused {
      border-color: color-mix(in srgb, var(--md-sys-color-primary) 44%, rgb(255 255 255 / 16%));
      background: var(--md-sys-color-surface-container-high);
      transform: translate3d(0, -2px, 0) scale(1.01);
      box-shadow:
        inset 0 0 0 2px var(--md-sys-color-primary),
        0 10px 24px rgb(0 0 0 / 24%);
    }

    .cast-photo {
      display: grid;
      width: calc(100% + 20px);
      aspect-ratio: 2 / 3;
      place-items: center;
      margin: -10px -10px 10px;
      overflow: hidden;
      border-radius: 18px 18px 12px 12px;
      background: rgb(255 255 255 / 10%);
      color: rgb(255 255 255 / 86%);
    }

    .cast-photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
    }

    .cast-name {
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      color: #fff;
      font-size: 17px;
      line-height: 1.25;
      font-weight: 700;
    }

    .cast-character {
      display: -webkit-box;
      overflow: hidden;
      margin-top: 10px;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      color: rgb(255 255 255 / 68%);
      font-size: 15px;
      line-height: 1.22;
    }

    .player-overlay {
      position: relative;
      width: 100%;
      height: 100%;
      color: #fff;
      pointer-events: none;
    }

    .player-top,
    .player-controls {
      position: absolute;
      left: 42px;
      right: 42px;
      transition: opacity 160ms ease;
    }

    .player-top {
      top: 34px;
    }

    .player-controls {
      right: 0;
      bottom: 0;
      left: 0;
      display: grid;
      gap: 18px;
      padding: 22px 42px 28px;
      background: rgb(0 0 0 / 74%);
      pointer-events: auto;
    }

    .hidden {
      opacity: 0;
    }

    .player-title {
      font-size: 26px;
      font-weight: 500;
    }

    .player-progress-row {
      display: grid;
      padding: 4px 3px;
    }

    .progress-touch {
      height: 28px;
      padding: 10px 0;
      border-radius: 999px;
    }

    .progress-touch.tv-focused {
      background: rgb(255 255 255 / 8%);
      transform: translate3d(0, -1px, 0) scaleY(1.04);
      box-shadow:
        0 0 0 3px var(--md-sys-color-primary),
        0 8px 18px rgb(0 0 0 / 30%);
    }

    .progress-track {
      height: 8px;
      overflow: hidden;
      border-radius: 999px;
      background: rgb(255 255 255 / 24%);
    }

    .progress-fill {
      height: 100%;
      background: #fff;
      transition: width 180ms linear;
    }

    .player-command-row {
      display: flex;
      align-items: center;
      gap: 16px;
      min-width: 0;
    }

    .player-primary-controls,
    .player-option-controls {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;
    }

    .player-option-controls {
      justify-content: flex-end;
      margin-left: auto;
    }

    .player-option-controls .tv-action {
      max-width: 260px;
    }

    .time-label {
      flex: none;
      color: rgb(255 255 255 / 72%);
      font-size: 16px;
      white-space: nowrap;
    }

    .menu {
      position: absolute;
      z-index: 4;
      max-height: 420px;
      overflow: hidden auto;
      padding: 8px;
      border-radius: 8px;
      background: var(--md-sys-color-surface-container-high);
      box-shadow: 0 20px 54px rgb(0 0 0 / 46%);
    }

    .menu-item {
      position: relative;
      display: block;
      width: 100%;
      padding: 14px 16px;
      border: 0;
      border-radius: 6px;
      color: inherit;
      background: transparent;
      text-align: left;
      font: inherit;
      overflow: hidden;
      transition:
        transform 320ms var(--motion-emphasized),
        background-color 180ms ease,
        box-shadow 320ms var(--motion-emphasized);
    }

    .menu-item.tv-focused {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-surface);
    }

    .subtitle-text {
      position: absolute;
      right: 12vw;
      bottom: 112px;
      left: 12vw;
      z-index: 3;
      display: grid;
      place-items: center;
      text-align: center;
      font-size: 30px;
      line-height: 1.35;
      text-shadow: 0 2px 5px rgb(0 0 0 / 80%);
      pointer-events: none;
    }

    .subtitle-text span {
      padding: 8px 16px;
      border-radius: 8px;
      background: rgb(0 0 0 / 56%);
    }

    .pgs-layer {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
    }

    .pgs-layer img {
      position: absolute;
    }

    .empty {
      display: grid;
      height: 100%;
      min-height: 300px;
      place-items: center;
      border-radius: 8px;
      background: var(--md-sys-color-surface-container);
      color: var(--md-sys-color-on-surface-variant);
      font-size: 20px;
    }

    #videoFallback {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      object-fit: contain;
      background: #000;
      z-index: -1;
    }

    @media (min-aspect-ratio: 20/9) {
      .content {
        padding-inline: 42px;
      }
      .detail-main {
        grid-template-columns: 320px minmax(0, 1fr);
      }
      .detail-poster {
        width: 320px;
      }
    }`;
