import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { CrudHttpService } from "./CrudHttpService";
import { UserCreateDto } from "../../features/users/dtos/user-create.schema";
import { UserPermissionsDto } from "../../features/users/dtos/user-permissions.schema";
import { UserResponseDto } from "../../features/users/dtos/user-response.schema";
import { UserUpdateDto } from "../../features/users/dtos/user-update.schema";

@Injectable({ providedIn: "root" })
export class UserService extends CrudHttpService<
  UserResponseDto,
  string,
  UserCreateDto,
  UserUpdateDto
> {
  protected readonly url = ENDPOINTS.USERS;

  constructor(http: HttpClient) {
    super(http);
  }

  FindByEmail(email: string, page = 1, pageSize = 50): Observable<UserResponseDto[]> {
    return this.GetAll({ email, page, pageSize });
  }

  FindByNormaliceName(normaliceName: string, page = 1, pageSize = 50): Observable<UserResponseDto[]> {
    return this.GetAll({ normaliceName, page, pageSize });
  }

  GetPermissions(userId: string): Observable<UserPermissionsDto> {
    return this.http.get<UserPermissionsDto>(`${this.url}/${userId}/permissions`);
  }

  UpdatePermissions(userId: string, permissions: UserPermissionsDto): Observable<UserPermissionsDto> {
    return this.http.put<UserPermissionsDto>(`${this.url}/${userId}/permissions`, permissions);
  }
}
