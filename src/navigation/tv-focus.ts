import type { RemoteKey } from '../shared/types';

type FocusDirection = Extract<RemoteKey, 'up' | 'down' | 'left' | 'right'>;

interface FocusCandidate {
  id: string;
  element: HTMLElement;
  rect: DOMRect;
  centerX: number;
  centerY: number;
  group: string;
}

export class TvFocusController {
  ensure(root: ParentNode, currentId: string | null, preferredId: string | null): string | null {
    const candidates = this.candidates(root);
    if (!candidates.length) return null;
    if (currentId && candidates.some((candidate) => candidate.id === currentId)) return currentId;
    if (preferredId && candidates.some((candidate) => candidate.id === preferredId)) return preferredId;
    if (preferredId) return currentId;
    return candidates[0]?.id ?? null;
  }

  move(root: ParentNode, currentId: string | null, direction: FocusDirection, preferredId: string | null): string | null {
    const candidates = this.candidates(root);
    if (!candidates.length) return null;
    const current = candidates.find((candidate) => candidate.id === currentId) ?? this.byId(candidates, preferredId) ?? candidates[0];
    if (!current) return null;
    const override = current.element.dataset[overrideKey(direction)];
    if (override && candidates.some((candidate) => candidate.id === override)) return override;

    const sameGroup = bestCandidate(
      candidates.filter((candidate) => candidate.group === current.group),
      current,
      direction,
    );
    if (sameGroup) return sameGroup.id;
    if (current.group === 'rail' && (direction === 'up' || direction === 'down')) return current.id;

    const next = bestCandidate(candidates, current, direction);

    return next?.id ?? current.id;
  }

  focus(root: ParentNode, id: string | null): void {
    if (!id) return;
    this.byId(this.candidates(root), id)?.element.focus({ preventScroll: true });
  }

  activate(root: ParentNode, id: string | null): void {
    if (!id) return;
    this.byId(this.candidates(root), id)?.element.click();
  }

  private byId(candidates: FocusCandidate[], id: string | null): FocusCandidate | null {
    return id ? candidates.find((candidate) => candidate.id === id) ?? null : null;
  }

  private candidates(root: ParentNode): FocusCandidate[] {
    return Array.from(root.querySelectorAll<HTMLElement>('[data-tv-focus]'))
      .filter((element) => isFocusable(element))
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          id: element.dataset.tvFocus ?? '',
          element,
          rect,
          centerX: rect.left + rect.width / 2,
          centerY: rect.top + rect.height / 2,
          group: element.dataset.tvFocusGroup ?? 'default',
        };
      })
      .filter((candidate) => candidate.id);
  }
}

function bestCandidate(candidates: FocusCandidate[], current: FocusCandidate, direction: FocusDirection): FocusCandidate | null {
  return (
    candidates
      .filter((candidate) => candidate.id !== current.id && isInDirection(current, candidate, direction))
      .map((candidate) => ({
        candidate,
        score: scoreCandidate(current, candidate, direction),
      }))
      .sort((a, b) => a.score - b.score)[0]?.candidate ?? null
  );
}

function isFocusable(element: HTMLElement): boolean {
  if (element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true') return false;
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  const style = window.getComputedStyle(element);
  return style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
}

function isInDirection(current: FocusCandidate, candidate: FocusCandidate, direction: FocusDirection): boolean {
  const tolerance = 8;
  if (direction === 'up') return candidate.centerY < current.centerY - tolerance;
  if (direction === 'down') return candidate.centerY > current.centerY + tolerance;
  if (direction === 'left') return candidate.centerX < current.centerX - tolerance;
  return candidate.centerX > current.centerX + tolerance;
}

function scoreCandidate(current: FocusCandidate, candidate: FocusCandidate, direction: FocusDirection): number {
  const dx = Math.abs(candidate.centerX - current.centerX);
  const dy = Math.abs(candidate.centerY - current.centerY);
  const main = direction === 'left' || direction === 'right' ? dx : dy;
  const cross = direction === 'left' || direction === 'right' ? dy : dx;
  const overlapBonus = overlapsOnCrossAxis(current.rect, candidate.rect, direction) ? -200 : 0;
  return main * 2 + cross + overlapBonus;
}

function overlapsOnCrossAxis(a: DOMRect, b: DOMRect, direction: FocusDirection): boolean {
  if (direction === 'left' || direction === 'right') {
    return Math.max(a.top, b.top) <= Math.min(a.bottom, b.bottom);
  }
  return Math.max(a.left, b.left) <= Math.min(a.right, b.right);
}

function overrideKey(direction: FocusDirection): 'tvUp' | 'tvDown' | 'tvLeft' | 'tvRight' {
  if (direction === 'up') return 'tvUp';
  if (direction === 'down') return 'tvDown';
  if (direction === 'left') return 'tvLeft';
  return 'tvRight';
}
