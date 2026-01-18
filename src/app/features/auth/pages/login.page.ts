import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import {getCurrentWindow} from "@tauri-apps/api/window";
import { AuthService } from "../data-access/auth.service";

@Component({
  selector: "app-login-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./login.page.html",
  styleUrl: "./login.page.css",
})
export class LoginPageComponent implements OnInit {
  username = "";
  password = "";
  errorMessage = "";

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      void this.router.navigate(["/ventas"]);
    }
  }

  async onSubmit(): Promise<void> {
    if (!this.username || !this.password) {
      this.errorMessage = "Completa usuario y contrasena.";
      return;
    }

    const ok = this.auth.login(this.username, this.password);
    if (!ok) {
      this.errorMessage = "Credenciales invalidas.";
      return;
    }

    this.errorMessage = "";
    try{
      await getCurrentWindow().setFullscreen(true);
    }catch(error){
      console.log(error);
    }
    void this.router.navigate(["/ventas"]);
  }
}
