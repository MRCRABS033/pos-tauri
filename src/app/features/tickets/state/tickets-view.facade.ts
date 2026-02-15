import { Injectable, signal } from "@angular/core";

@Injectable()
export class TicketsViewFacade {
  readonly selectedDate = signal<string>("");
  readonly selectedCashBoxId = signal<string | null>(null);
  readonly showReturnModal = signal(false);

  setSelectedDate(date: string): void {
    this.selectedDate.set(date);
  }

  setSelectedCashBoxId(cashBoxId: string | null): void {
    this.selectedCashBoxId.set(cashBoxId);
  }

  openReturnModal(): void {
    this.showReturnModal.set(true);
  }

  closeReturnModal(): void {
    this.showReturnModal.set(false);
  }
}
