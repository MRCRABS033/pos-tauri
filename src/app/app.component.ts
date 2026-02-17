import { Component, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from "@angular/router";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { AuthService } from "./core/services/auth.service";
import { MatButtonModule } from "@angular/material/button";
import { CashActionService } from "./core/services/cash-action.service";
import { KeyboardShortcutsService } from "./core/services/keyboard-shortcuts.service";
import { Subscription } from "rxjs";
import { CashBoxSessionService } from "./core/services/cash-box-session.service";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent implements OnDestroy {
  private unsubscribeShortcuts: (() => void) | null = null;
  private cashBoxStateSub?: Subscription;
  readonly hasOpenCashBox = signal(false);

  constructor(
    private auth: AuthService,
    private router: Router,
    private cashAction: CashActionService,
    private shortcuts: KeyboardShortcutsService,
    private cashBoxSession: CashBoxSessionService
  ) {
    this.unsubscribeShortcuts = this.shortcuts.listen({
      priority: 50,
      when: () => this.auth.isAuthenticated(),
      handler: (event) => this.handleNavigationShortcuts(event),
    });
    this.cashBoxStateSub = this.cashBoxSession.hasOpenCashBox$.subscribe((open) => {
      this.hasOpenCashBox.set(open);
    });
    void this.cashBoxSession.refreshFromServer().subscribe();
  }

  isAuthenticated(): boolean {
    return this.auth.isAuthenticated();
  }

  isOwner(): boolean {
    return this.auth.isOwner();
  }

  isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  canView(permission: string): boolean {
    return this.auth.hasPermission(permission);
  }

  canOperate(): boolean {
    return this.isAuthenticated() && this.hasOpenCashBox();
  }

  async logout(): Promise<void> {
    this.auth.logout();
    try {
      await getCurrentWindow().setFullscreen(false);
    } catch {
      // Ignore fullscreen errors in dev.
    }
    void this.router.navigate(["/login"]);
  }

  private handleNavigationShortcuts(event: KeyboardEvent): boolean {
    if (event.key === "F1") {
      event.preventDefault();
      void this.router.navigate([this.canOperate() ? "/ventas" : "/corte"]);
      return true;
    } else if (event.key === "F3") {
      event.preventDefault();
      void this.router.navigate([this.canOperate() ? "/producto" : "/corte"]);
      return true;
    } else if (event.key === "F4") {
      event.preventDefault();
      void this.router.navigate([this.canOperate() ? "/inventario" : "/corte"]);
      return true;
    }
    return false;
  }

  openCashOut(): void {
    if (!this.isAuthenticated()) return;
    if (!this.canOperate()) {
      void this.router.navigate(["/corte"]);
      return;
    }
    void this.router.navigate(["/ventas"]).then(() => {
      this.cashAction.request("cash-out");
    });
  }

  openCashIn(): void {
    if (!this.isAuthenticated()) return;
    if (!this.canOperate()) {
      void this.router.navigate(["/corte"]);
      return;
    }
    void this.router.navigate(["/ventas"]).then(() => {
      this.cashAction.request("cash-in");
    });
  }

  ngOnDestroy(): void {
    this.unsubscribeShortcuts?.();
    this.cashBoxStateSub?.unsubscribe();
  }
}
