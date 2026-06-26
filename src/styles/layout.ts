import { css } from 'lit';

export const layoutStyles = css`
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
    display: grid;
    width: 100%;
    height: 100%;
    place-items: center;
    padding: var(--tv-safe-block) var(--tv-safe-inline);
  }

  .setup {
    display: grid;
    grid-template-columns: minmax(360px, 1fr) minmax(420px, 540px);
    gap: clamp(40px, 6vw, 96px);
    width: min(1180px, 90vw);
    align-items: center;
  }

  .brand {
    display: grid;
    gap: 18px;
  }

  .brand h1 {
    font-size: clamp(48px, 5vw, 76px);
    line-height: 1;
    font-weight: 500;
    letter-spacing: 0;
  }

  .brand p {
    max-width: 520px;
    color: var(--md-sys-color-on-surface-variant);
    font-size: 22px;
    line-height: 1.38;
  }

  .home {
    display: grid;
    width: 100%;
    height: 100%;
    grid-template-columns: 120px minmax(0, 1fr);
  }

  .rail {
    display: grid;
    grid-auto-rows: min-content;
    gap: 10px;
    align-content: start;
    justify-items: center;
    padding: 24px 10px;
    background: var(--md-sys-color-surface-container-lowest);
    border-right: 1px solid var(--md-sys-color-outline-variant);
  }

  .content {
    min-width: 0;
    height: 100%;
    padding: 34px var(--tv-safe-inline) 0;
    overflow: hidden;
  }

  .topbar {
    display: flex;
    min-height: 72px;
    align-items: center;
    gap: 24px;
    margin-bottom: 18px;
  }

  .topbar-text {
    flex: 1;
    min-width: 0;
  }

  .page-title {
    font-size: clamp(34px, 3vw, 48px);
    line-height: 1.08;
    font-weight: 500;
    letter-spacing: 0;
  }

  .page-subtitle {
    margin-top: 6px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 18px;
    line-height: 1.4;
  }

  .library-grid,
  .folders,
  .settings-layout {
    height: calc(100vh - 124px);
    overflow: hidden auto;
    scroll-behavior: smooth;
  }

  .library-grid {
    padding: 18px 4px 56px;
  }

  .grid-inner {
    display: grid;
    grid-template-columns: repeat(var(--grid-columns, 5), minmax(0, 1fr));
    gap: clamp(18px, 1.7vw, 28px);
    max-width: 1600px;
  }

  .folders {
    display: grid;
    align-content: start;
    gap: 12px;
    padding: 10px 24px 48px 0;
    max-width: 1180px;
  }

  .settings-layout {
    display: grid;
    grid-template-columns: minmax(420px, 1.15fr) minmax(320px, 0.85fr);
    gap: 24px;
    align-items: start;
    padding: 10px 0 56px;
    max-width: 1360px;
  }

  .settings-column {
    display: grid;
    align-content: start;
    gap: 20px;
  }

  .detail {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--md-sys-color-surface-container-lowest);
  }

  .backdrop {
    position: absolute;
    inset: 0;
    background-position: center;
    background-size: cover;
    opacity: 0.34;
    filter: saturate(0.92);
  }

  .detail::after {
    position: absolute;
    inset: 0;
    content: "";
    background:
      linear-gradient(90deg, rgb(11 12 16 / 98%) 0%, rgb(11 12 16 / 88%) 42%, rgb(11 12 16 / 44%) 100%),
      linear-gradient(0deg, rgb(11 12 16 / 92%) 0%, rgb(11 12 16 / 18%) 55%, rgb(11 12 16 / 72%) 100%);
  }

  .detail-content {
    position: relative;
    z-index: 1;
    display: grid;
    height: 100%;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 26px;
    padding: var(--tv-safe-block) var(--tv-safe-inline) 36px;
  }

  .detail-main {
    display: grid;
    grid-template-columns: clamp(240px, 17vw, 330px) minmax(0, 860px);
    gap: clamp(34px, 4vw, 72px);
    align-items: start;
    align-self: start;
    padding-top: clamp(34px, 6vh, 74px);
  }

  .detail-copy {
    min-width: 0;
    padding-top: clamp(12px, 2.2vh, 28px);
  }

  .cast-section {
    min-width: 0;
  }

  @media (width <= 1400px) {
    .home {
      grid-template-columns: 104px minmax(0, 1fr);
    }

    .content {
      padding-inline: 36px;
    }

    .grid-inner {
      max-width: none;
    }

    .settings-layout {
      grid-template-columns: 1fr;
      max-width: 980px;
    }
  }
`;
