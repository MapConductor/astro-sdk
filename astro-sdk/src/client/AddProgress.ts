// js-sdk-vue/src/AddProgress.ts の AddProgressTracker 部分のコピー（js-sdk-react と同一）。3 系統が揃ったら js-sdk-core へ移す（ASTRO_PORT.md 進捗 7）。
import { subscribeOverlaysAdded, type TileActivity } from '@mapconductor/js-sdk-core';
export interface AddProgressCallbacks {
    onAddStart?: (total: number) => void;
    onAddProgress?: (added: number, total: number) => void;
    onAddEnd?: (total: number) => void;
}

const PROGRESS_INTERVAL_MS = 100;
/** Drawing alone counts as work only once it has lasted this long: a camera move over cached tiles does not. */
export const DRAW_START_DELAY_MS = 200;
/** Quiet this long -- nothing handed over, arriving or drawn -- before onAddEnd. */
export const SETTLE_MS = 400;

/** How the tracker waits; injectable so that tests can drive time. */
export interface AddProgressTimers {
    set(callback: () => void, ms: number): unknown;
    clear(handle: unknown): void;
}

const realTimers: AddProgressTimers = {
    set: (callback, ms) => setTimeout(callback, ms),
    clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/**
 * The states one collection handed over and how many of them are on the map.
 * Kept apart from the UI framework so that it can be driven directly.
 */
export class AddProgressTracker {
    /** State objects handed over and not on the map yet, by id. */
    private pending = new Map<object, string>();
    private total = 0;
    private added = 0;
    private lastProgressAt = 0;
    private timer: unknown = null;

    /** Between an onAddStart and its onAddEnd. */
    private started = false;
    /** The last list had states: an empty list after an empty one hands nothing over. */
    private hadStates = false;
    /** The collection's tiles are being drawn (or its tiler is taking a list). */
    private drawing = false;
    /** When the last reason to be busy ended: a hand-over, the last arrival, drawing stopping. */
    private quietSince = -Infinity;
    private settle: unknown = null;
    private drawStart: unknown = null;

    private readonly callbacks: () => AddProgressCallbacks;
    private readonly now: () => number;
    private readonly timers: AddProgressTimers;

    constructor(
        callbacks: () => AddProgressCallbacks,
        now: () => number = () => performance.now(),
        timers: AddProgressTimers = realTimers,
    ) {
        this.callbacks = callbacks;
        this.now = now;
        this.timers = timers;
    }

    /**
     * A list of `size` states was handed to the collector: the states it added
     * and the ids it removed.
     */
    track(added: readonly { id: string }[], removedIds: readonly string[], size: number): void {
        const hadStates = this.hadStates;
        this.hadStates = size > 0;
        if (size === 0 && !hadStates) return;
        if (this.pending.size > 0 && removedIds.length > 0) {
            const removed = new Set(removedIds);
            for (const [state, id] of this.pending) {
                if (removed.has(id)) {
                    this.pending.delete(state);
                    this.total--;
                }
            }
        }
        this.quietSince = this.now();
        if (added.length > 0) {
            this.cancelTimer();
            this.pending = new Map(added.map(state => [state as object, state.id]));
            this.total = added.length;
            this.added = 0;
            this.lastProgressAt = 0;
            this.begin(this.total);
        } else if (!this.started) {
            this.total = 0;
            this.added = 0;
            this.begin(0);
        }
        this.scheduleSettle();
    }

    /** States reached the map (any collection's: the others are not ours). */
    arrived(states: readonly object[]): void {
        if (this.pending.size === 0) return;
        let hit = false;
        for (const state of states) {
            if (this.pending.delete(state)) {
                this.added++;
                hit = true;
            }
        }
        if (!hit) return;
        if (this.pending.size === 0) {
            this.quietSince = this.now();
            this.scheduleSettle();
        } else {
            this.reportProgress();
        }
    }

    /** Whether the collection's tiles are being drawn now. */
    drawingChanged(drawing: boolean): void {
        if (drawing === this.drawing) return;
        this.drawing = drawing;
        if (drawing) {
            this.clear('settle');
            if (!this.started && this.drawStart == null) {
                this.drawStart = this.timers.set(() => {
                    this.drawStart = null;
                    if (this.drawing && !this.started) {
                        this.total = 0;
                        this.added = 0;
                        this.begin(0);
                    }
                }, DRAW_START_DELAY_MS);
            }
        } else {
            this.clear('drawStart');
            this.quietSince = this.now();
            this.scheduleSettle();
        }
    }

    dispose(): void {
        this.cancelTimer();
        this.clear('settle');
        this.clear('drawStart');
        this.pending.clear();
    }

    private begin(total: number): void {
        this.started = true;
        this.clear('drawStart');
        this.callbacks().onAddStart?.(total);
    }

    private scheduleSettle(): void {
        if (!this.started) return;
        this.clear('settle');
        this.settle = this.timers.set(() => {
            this.settle = null;
            this.finishIfIdle();
        }, SETTLE_MS);
    }

    private finishIfIdle(): void {
        if (!this.started || this.drawing || this.pending.size > 0) return;
        if (this.quietSince + SETTLE_MS - this.now() > 0) {
            this.scheduleSettle();
            return;
        }
        this.cancelTimer();
        this.started = false;
        const count = this.total;
        this.total = 0;
        this.added = 0;
        if (count > 0) this.callbacks().onAddProgress?.(count, count);
        this.callbacks().onAddEnd?.(count);
    }

    private reportProgress(): void {
        if (this.timer != null) return;
        const wait = this.lastProgressAt + PROGRESS_INTERVAL_MS - this.now();
        if (wait <= 0) this.emitProgress();
        else this.timer = this.timers.set(() => this.emitProgress(), wait);
    }

    private emitProgress(): void {
        this.timer = null;
        if (this.pending.size === 0) return;
        this.lastProgressAt = this.now();
        this.callbacks().onAddProgress?.(this.added, this.total);
    }

    private cancelTimer(): void {
        if (this.timer != null) this.timers.clear(this.timer);
        this.timer = null;
    }

    private clear(which: 'settle' | 'drawStart'): void {
        const handle = this[which];
        if (handle != null) this.timers.clear(handle);
        this[which] = null;
    }
}


/**
 * Tracks the states one collection hands over. Call the returned function
 * whenever a list is handed to the collector, with the states it added, the
 * ids it removed and how many states the collection now has. With `activity`
 * (see `useOverlayTileActivity`), it also follows the map's tiler for this
 * kind of overlay: busy while it draws tiles.
 *
 * `callbacks` is read on every call, so it can return the component's current
 * props (`() => ({ onAddStart: props.onAddStart, ... })`).
 */

/**
 * The element-side `useAddProgress`: the tracker, plus the subscriptions it
 * needs while the callbacks are set and the element is on a map.
 */
export class AddProgress {
  private readonly tracker: AddProgressTracker;
  private unsubscribeAdded: (() => void) | null = null;
  private unsubscribeActivity: (() => void) | null = null;
  private activity: TileActivity | null = null;

  constructor(private readonly callbacks: () => AddProgressCallbacks) {
    this.tracker = new AddProgressTracker(callbacks);
  }

  private get wanted(): boolean {
    const { onAddStart, onAddProgress, onAddEnd } = this.callbacks();
    return onAddStart != null || onAddProgress != null || onAddEnd != null;
  }

  /** Call when the callbacks or the map's tile activity may have changed. */
  refresh(activity: TileActivity | null): void {
    const wanted = this.wanted;
    if (wanted && !this.unsubscribeAdded) {
      this.unsubscribeAdded = subscribeOverlaysAdded((states) => this.tracker.arrived(states));
    } else if (!wanted && this.unsubscribeAdded) {
      this.unsubscribeAdded();
      this.unsubscribeAdded = null;
    }
    const next = wanted ? activity : null;
    if (next === this.activity) return;
    this.unsubscribeActivity?.();
    this.unsubscribeActivity = null;
    if (this.activity) this.tracker.drawingChanged(false);
    this.activity = next;
    if (next) {
      this.tracker.drawingChanged(next.active);
      this.unsubscribeActivity = next.subscribe((busy) => this.tracker.drawingChanged(busy));
    }
  }

  track(added: readonly { id: string }[], removedIds: readonly string[], size: number): void {
    if (this.wanted) this.tracker.track(added, removedIds, size);
  }

  dispose(): void {
    this.refresh(null);
    this.unsubscribeAdded?.();
    this.unsubscribeAdded = null;
    this.tracker.dispose();
  }
}
