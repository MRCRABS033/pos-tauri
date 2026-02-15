import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { Router } from "@angular/router";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { firstValueFrom } from "rxjs";
import { AuthService } from "../../../core/services/auth.service";
import { loginFormValidators } from "../validators/forms/login-form.validator";

@Component({
  selector: "app-login-page",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: "./login.page.html",
  styleUrl: "./login.page.css",
})
export class LoginPageComponent implements OnInit {
  form!: FormGroup;
  errorMessage = "";

  constructor(
    private auth: AuthService,
    private router: Router,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ["", loginFormValidators.email],
      password: ["", loginFormValidators.password],
    });

    if (this.auth.isAuthenticated()) {
      void this.router.navigate(["/ventas"]);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.errorMessage = "Completa usuario y contrasena.";
      return;
    }

    try {
      await firstValueFrom(
        this.auth.login({
          email: this.form.value.email,
          password: this.form.value.password,
        })
      );
    } catch {
      this.errorMessage = "Credenciales invalidas.";
      return;
    }

    this.errorMessage = "";
    try {
      await getCurrentWindow().setFullscreen(true);
    } catch {
      // Ignore fullscreen errors in dev.
    }
    void this.router.navigate(["/ventas"]);
  }
}
