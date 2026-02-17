import { Injectable, computed, signal } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";

import { AuthService } from "../../../core/services/auth.service";
import { UserService } from "../../../core/services/user.service";
import { UserCreateDto } from "../dtos/user-create.schema";
import { UserPermissionsDto } from "../dtos/user-permissions.schema";
import { UserResponseDto } from "../dtos/user-response.schema";
import { UserUpdateDto } from "../dtos/user-update.schema";
import { resolveProblemMessage } from "../../../core/interceptors/problem-details.util";

const ALL_PERMISSION_CODES = [
  "products.read",
  "products.create",
  "products.update",
  "products.delete",
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
  "permissions.read",
  "permissions.manage",
  "cashflows.read",
  "cashflows.create",
  "cashbox.read",
  "cashbox.open",
  "cashbox.close",
  "reports.profits.read",
  "reports.cashcuts.read",
  "useractivity.read",
] as const;

@Injectable()
export class UserPermissionsFacade {
  readonly roles = ["Admin", "User", "Cashier"] as const;
  userId = "";
  userSearch = "";
  creating = signal(false);
  updatingUser = signal(false);
  loading = signal(false);
  saving = signal(false);
  usersLoading = signal(false);
  usersError = signal("");
  users = signal<UserResponseDto[]>([]);
  selectedUser = signal<UserResponseDto | null>(null);
  errorMessage = signal("");
  successMessage = signal("");
  userActionError = signal("");
  userActionSuccess = signal("");
  permissions = signal<UserPermissionsDto | null>(null);
  createModel: UserCreateDto = {
    name: "",
    lastName: "",
    email: "",
    password: "",
    phone: null,
    isActive: true,
    role: "User",
  };
  editModel: UserUpdateDto = {
    id: "",
    name: "",
    lastName: "",
    email: "",
    phone: null,
    isActive: true,
    password: null,
    role: "User",
  };

  permissionEntries = computed(() =>
    Object.entries(this.permissions() ?? {}).sort(([a], [b]) => a.localeCompare(b))
  );

  filteredUsers = computed(() => {
    const term = this.userSearch.trim().toLowerCase();
    if (!term) return this.users();
    return this.users().filter((user) => {
      const fullName = `${user.name} ${user.lastName}`.toLowerCase();
      return fullName.includes(term) || (user.email ?? "").toLowerCase().includes(term);
    });
  });

  constructor(
    private auth: AuthService,
    private usersService: UserService
  ) {}

  get canManagePermissions(): boolean {
    return this.auth.isAdmin();
  }

  initialize(): void {
    if (this.canManagePermissions) {
      this.loadUsers();
    }
  }

  loadPermissions(): void {
    this.successMessage.set("");
    this.errorMessage.set("");
    const userId = this.userId.trim();
    if (!userId) {
      this.errorMessage.set("Selecciona un usuario.");
      return;
    }

    this.loading.set(true);
    this.usersService.GetPermissions(userId).subscribe({
      next: (permissions) => {
        this.permissions.set(this.mergeWithAllPermissions(permissions));
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.permissions.set(null);
        this.errorMessage.set(this.mapErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  loadUsers(): void {
    this.usersLoading.set(true);
    this.usersError.set("");
    this.usersService.GetAll({ page: 1, pageSize: 200 }).subscribe({
      next: (users) => {
        const list = Array.isArray(users) ? users : [];
        this.users.set(list);
        this.usersLoading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.users.set([]);
        this.usersError.set(this.mapErrorMessage(error));
        this.usersLoading.set(false);
      },
    });
  }

  selectUser(user: UserResponseDto): void {
    this.selectedUser.set(user);
    this.userId = user.id;
    this.editModel = {
      id: user.id,
      name: user.name ?? "",
      lastName: user.lastName ?? "",
      email: user.email ?? "",
      phone: user.phone ?? null,
      isActive: !!user.isActive,
      password: null,
      role: user.role ?? "User",
    };
    this.userActionError.set("");
    this.userActionSuccess.set("");
    this.loadPermissions();
  }

  updateUserSearch(term: string): void {
    this.userSearch = term;
  }

  onPermissionToggle(key: string, event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) return;

    const current = this.permissions();
    if (!current) return;

    this.permissions.set({
      ...current,
      [key]: input.checked,
    });
  }

  savePermissions(): void {
    this.successMessage.set("");
    this.errorMessage.set("");
    const userId = this.userId.trim();
    const permissions = this.permissions();

    if (!userId || !permissions) {
      this.errorMessage.set("Carga primero los permisos del usuario.");
      return;
    }

    this.saving.set(true);
    this.usersService.UpdatePermissions(userId, permissions).subscribe({
      next: (saved) => {
        this.permissions.set(this.mergeWithAllPermissions(saved ?? permissions));
        this.successMessage.set("Permisos actualizados.");
        this.saving.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.mapErrorMessage(error));
        this.saving.set(false);
      },
    });
  }

  createUser(): void {
    this.userActionError.set("");
    this.userActionSuccess.set("");

    const payload = this.normalizeCreatePayload();
    if (!payload) {
      return;
    }

    this.creating.set(true);
    this.usersService.Create(payload).subscribe({
      next: () => {
        this.userActionSuccess.set("Usuario creado correctamente.");
        this.createModel = {
          name: "",
          lastName: "",
          email: "",
          password: "",
          phone: null,
          isActive: true,
          role: "User",
        };
        this.creating.set(false);
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => {
        this.userActionError.set(this.mapErrorMessage(error));
        this.creating.set(false);
      },
    });
  }

  updateSelectedUser(): void {
    this.userActionError.set("");
    this.userActionSuccess.set("");
    if (!this.selectedUser()) {
      this.userActionError.set("Selecciona un usuario para editar.");
      return;
    }

    const payload = this.normalizeUpdatePayload();
    if (!payload) {
      return;
    }

    this.updatingUser.set(true);
    this.usersService.Update(payload.id, payload).subscribe({
      next: (updated) => {
        this.selectedUser.set(updated ?? this.selectedUser());
        this.userActionSuccess.set("Usuario actualizado correctamente.");
        this.updatingUser.set(false);
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => {
        this.userActionError.set(this.mapErrorMessage(error));
        this.updatingUser.set(false);
      },
    });
  }

  private normalizeCreatePayload(): UserCreateDto | null {
    const name = this.createModel.name.trim();
    const lastName = this.createModel.lastName.trim();
    const email = this.createModel.email.trim();
    const password = this.createModel.password.trim();
    const role = this.createModel.role.trim();
    const phone = (this.createModel.phone ?? "").trim();

    if (!name || !lastName || !email || !password || !role) {
      this.userActionError.set("Completa nombre, apellido, email, password y rol.");
      return null;
    }
    if (password.length < 8) {
      this.userActionError.set("La contraseña debe tener al menos 8 caracteres.");
      return null;
    }

    return {
      name,
      lastName,
      email,
      password,
      phone: phone || null,
      isActive: !!this.createModel.isActive,
      role,
    };
  }

  private normalizeUpdatePayload(): UserUpdateDto | null {
    const id = this.editModel.id.trim();
    const name = this.editModel.name.trim();
    const lastName = this.editModel.lastName.trim();
    const email = this.editModel.email.trim();
    const role = this.editModel.role.trim();
    const phone = (this.editModel.phone ?? "").trim();
    const password = (this.editModel.password ?? "").trim();

    if (!id || !name || !lastName || !email || !role) {
      this.userActionError.set("Completa nombre, apellido, email y rol para editar.");
      return null;
    }
    if (password.length > 0 && password.length < 8) {
      this.userActionError.set("Si cambias la contraseña, debe tener al menos 8 caracteres.");
      return null;
    }

    return {
      id,
      name,
      lastName,
      email,
      phone: phone || null,
      isActive: !!this.editModel.isActive,
      role,
      password: password || null,
    };
  }

  private mapErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 403) {
      return "Solo el administrador puede gestionar permisos";
    }
    const validation = this.extractValidationError(error.error);
    if (validation) {
      return validation;
    }
    return resolveProblemMessage(error, "No se pudo completar la operación.");
  }

  private extractValidationError(errorBody: unknown): string | null {
    if (!errorBody || typeof errorBody !== "object") {
      return null;
    }
    const candidate = errorBody as { errors?: Record<string, string[] | undefined> };
    if (!candidate.errors || typeof candidate.errors !== "object") {
      return null;
    }

    const passwordErrors = candidate.errors["Password"];
    if (Array.isArray(passwordErrors) && passwordErrors.length > 0) {
      return "La contraseña debe tener al menos 8 caracteres.";
    }

    const firstEntry = Object.values(candidate.errors).find((value) => Array.isArray(value) && value.length > 0);
    if (Array.isArray(firstEntry) && firstEntry.length > 0) {
      const first = firstEntry[0];
      return typeof first === "string" && first.trim() ? first : null;
    }
    return null;
  }

  private mergeWithAllPermissions(input: UserPermissionsDto | null | undefined): UserPermissionsDto {
    const normalized: UserPermissionsDto = {};
    for (const code of ALL_PERMISSION_CODES) {
      normalized[code] = false;
    }

    const source = input ?? {};
    for (const [key, value] of Object.entries(source)) {
      normalized[key] = !!value;
    }
    return normalized;
  }
}
