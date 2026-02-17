import { Injectable } from "@angular/core";
import { fromEvent, Subscription } from "rxjs";

type ShortcutListener = {
  id: number;
  priority: number;
  when?: () => boolean;
  handler: (event: KeyboardEvent) => boolean | void;
};

@Injectable({ providedIn: "root" })
export class KeyboardShortcutsService {
  private listeners: ShortcutListener[] = [];
  private seq = 0;
  private keydownSub: Subscription;

  constructor() {
    this.keydownSub = fromEvent<KeyboardEvent>(window, "keydown").subscribe((event) => {
      this.dispatch(event);
    });
  }

  listen(options: {
    handler: (event: KeyboardEvent) => boolean | void;
    when?: () => boolean;
    priority?: number;
  }): () => void {
    const listener: ShortcutListener = {
      id: ++this.seq,
      handler: options.handler,
      when: options.when,
      priority: options.priority ?? 100,
    };
    this.listeners.push(listener);

    return () => {
      this.listeners = this.listeners.filter((item) => item.id !== listener.id);
    };
  }

  private dispatch(event: KeyboardEvent): void {
    const ordered = [...this.listeners].sort((a, b) => {
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      return b.id - a.id;
    });

    for (const listener of ordered) {
      if (listener.when && !listener.when()) {
        continue;
      }
      const handled = listener.handler(event) === true;
      if (handled) {
        break;
      }
    }
  }
}
