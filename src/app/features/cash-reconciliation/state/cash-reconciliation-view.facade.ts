import { Injectable, signal } from "@angular/core";

export type CashReconciliationMode = "session" | "history";
export type HistorySubView = "overview" | "cut" | "employee";

@Injectable()
export class CashReconciliationViewFacade {
  readonly viewMode = signal<CashReconciliationMode>("session");
  readonly historySubView = signal<HistorySubView>("overview");

  setViewMode(mode: CashReconciliationMode): void {
    this.viewMode.set(mode);
  }

  setHistorySubView(mode: HistorySubView): void {
    this.historySubView.set(mode);
  }
}
