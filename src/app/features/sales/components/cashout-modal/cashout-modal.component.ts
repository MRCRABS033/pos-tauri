import { Component, EventEmitter, Input, OnDestroy, Output, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { A11yModule } from "@angular/cdk/a11y";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { CashFlowService } from "../../../../core/services/cash-flow.service";
import { KeyboardShortcutsService } from "../../../../core/services/keyboard-shortcuts.service";

@Component({
  selector: "app-cashout-modal",
  standalone: true,
  imports: [CommonModule, FormsModule, A11yModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: "./cashout-modal.component.html",
  styleUrl: "./cashout-modal.component.css",
})
export class CashoutModalComponent implements OnDestroy {
  @Input() cashBoxId: string | null = null;
  @Input() cashTotal = 0;
  @Output() close = new EventEmitter<void>();
  @Output() completed = new EventEmitter<void>();

  amount = signal("");
  motive = signal("Salida de efectivo");
  errorMessage = signal("");
  submitting = signal(false);
  private unsubscribeShortcuts: (() => void) | null = null;

  constructor(
    private cashFlows: CashFlowService,
    private shortcuts: KeyboardShortcutsService
  ) {
    this.unsubscribeShortcuts = this.shortcuts.listen({
      priority: 300,
      handler: (event) => {
        if (event.key !== "Escape") return false;
        event.preventDefault();
        event.stopPropagation();
        this.close.emit();
        return true;
      },
    });
  }

  onAmountInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) {
      return;
    }
    const raw = input.value;
    const sanitized = raw.replace(/[^\d.]/g, "");
    if (!sanitized) {
      input.value = "";
      this.amount.set("");
      return;
    }
    const parts = sanitized.split(".");
    const normalized = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join("")}` : parts[0];
    input.value = normalized;
    this.amount.set(normalized);
  }

  submit(): void {
    this.errorMessage.set("");
    const cashBoxId = this.cashBoxId;
    if (!cashBoxId) {
      this.errorMessage.set("No hay caja activa.");
      return;
    }
    const amount = Number(this.amount());
    if (!Number.isFinite(amount) || amount <= 0) {
      this.errorMessage.set("Ingresa un monto válido.");
      return;
    }
    if (this.cashTotal <= 0) {
      this.errorMessage.set("Fondos insuficientes en caja.");
      return;
    }
    if (amount > this.cashTotal) {
      this.errorMessage.set("Fondos insuficientes en caja.");
      return;
    }
    const motive = this.motive().trim() || "Salida de efectivo";
    this.submitting.set(true);
    this.cashFlows
      .Create({
        motive,
        amount,
        type: 2,
        cashBoxId,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.amount.set("");
          this.motive.set("Salida de efectivo");
          this.completed.emit();
          this.close.emit();
        },
        error: (error) => {
          const message =
            typeof error?.error === "string"
              ? error.error
              : error?.error?.message || error?.message || "No se pudo registrar la salida.";
          this.errorMessage.set(message);
          this.submitting.set(false);
        },
      });
  }

  ngOnDestroy(): void {
    this.unsubscribeShortcuts?.();
  }
}
