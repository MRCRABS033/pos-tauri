import { ComponentFixture, TestBed } from "@angular/core/testing";
import { of } from "rxjs";

import { UserPermissionsPageComponent } from "./user-permissions.page";
import { AuthService } from "../../../core/services/auth.service";
import { UserService } from "../../../core/services/user.service";

describe("UserPermissionsPageComponent", () => {
  let component: UserPermissionsPageComponent;
  let fixture: ComponentFixture<UserPermissionsPageComponent>;
  let authStub: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authStub = jasmine.createSpyObj<AuthService>("AuthService", ["isAdmin"]);
    authStub.isAdmin.and.returnValue(false);

    const userStub = jasmine.createSpyObj<UserService>("UserService", ["GetPermissions", "UpdatePermissions"]);
    userStub.GetPermissions.and.returnValue(of({}));
    userStub.UpdatePermissions.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [UserPermissionsPageComponent],
      providers: [
        { provide: AuthService, useValue: authStub },
        { provide: UserService, useValue: userStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserPermissionsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("disables permissions management for non-admin", () => {
    expect(component.canManagePermissions).toBeFalse();
  });

  it("enables permissions management for admin", () => {
    authStub.isAdmin.and.returnValue(true);
    expect(component.canManagePermissions).toBeTrue();
  });
});
