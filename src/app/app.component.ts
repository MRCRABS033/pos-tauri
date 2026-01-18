import { Component, HostListener } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from "@angular/router";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { AuthService } from "./features/auth/data-access/auth.service";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  constructor(private auth: AuthService, private router: Router) {}

  isAuthenticated(): boolean {
    return this.auth.isAuthenticated();
  }

  async logout(): Promise<void> {
    this.auth.logout();
    try {
      await getCurrentWindow().setFullscreen(false);
    } catch (error) {
      console.log(error);
    }
    void this.router.navigate(["/login"]);
  }

  @HostListener("window:keydown", ["$event"])
  onKeydown(event: KeyboardEvent): void {
    if (!this.auth.isAuthenticated()) {
      return;
    }

    if (event.key === "F1") {
      event.preventDefault();
      void this.router.navigate(["/ventas"]);

    } else if (event.key === "F2") {
      event.preventDefault();
      void this.router.navigate(["/clientes"]);
    } else if (event.key === "F3") {
      event.preventDefault();
      void this.router.navigate(["/producto"]);
    }else if (event.key === "F4") {
      event.preventDefault();
      void this.router.navigate(["/inventario"]);
    }
  }
}
