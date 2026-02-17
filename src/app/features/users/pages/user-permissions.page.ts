import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatListItem, MatNavList } from "@angular/material/list";

import { UserPermissionsFacade } from "../state/user-permissions.facade";
import { UiCardComponent } from "../../../shared/components/ui-card/ui-card.component";
import { UiStatePanelComponent } from "../../../shared/components/ui-state-panel/ui-state-panel.component";

@Component({
  selector: "app-user-permissions-page",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatNavList,
    MatListItem,
    UiCardComponent,
    UiStatePanelComponent,
  ],
  providers: [UserPermissionsFacade],
  templateUrl: "./user-permissions.page.html",
  styleUrl: "./user-permissions.page.css",
})
export class UserPermissionsPageComponent {
  readonly sections: Array<{ id: "users" | "permissions"; label: string }> = [
    { id: "users", label: "Usuarios" },
    { id: "permissions", label: "Permisos" },
  ];
  activeSection: "users" | "permissions" = "users";

  constructor(public facade: UserPermissionsFacade) {
    this.facade.initialize();
  }

  get canManagePermissions(): boolean {
    return this.facade.canManagePermissions;
  }

  setSection(section: "users" | "permissions"): void {
    this.activeSection = section;
  }
}
