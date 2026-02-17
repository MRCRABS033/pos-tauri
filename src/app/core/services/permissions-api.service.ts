import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { ENDPOINTS } from "../config/endpoints";
import { UserPermissionsResponse } from "../auth/auth.types";

@Injectable({ providedIn: "root" })
export class PermissionsApiService {
  constructor(private readonly http: HttpClient) {}

  getUserPermissions(userId: string): Observable<UserPermissionsResponse> {
    return this.http.get<UserPermissionsResponse>(`${ENDPOINTS.USERS}/${userId}/permissions`);
  }
}
