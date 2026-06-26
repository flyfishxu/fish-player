import { css } from 'lit';

export const playerStyles = css`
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
    border-radius: 12px;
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

  #videoFallback {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    object-fit: contain;
    background: #000;
    z-index: -1;
  }
`;
