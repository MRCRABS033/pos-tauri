import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

import { CrudServiceInterface } from "../interfaces/services/crud.interface";

type QueryParams = Record<string, string | number | boolean | null | undefined>;

export abstract class CrudHttpService<T, TId = number, TCreate = Partial<T>, TUpdate = Partial<T>>
  implements CrudServiceInterface<T, TId, TCreate, TUpdate>
{
  protected abstract readonly url: string;

  protected constructor(protected http: HttpClient) {}

  GetAll(params?: QueryParams): Observable<T[]> {
    const queryParams: QueryParams = { ...(params ?? {}) };
    if (queryParams["page"] === undefined || queryParams["page"] === null) {
      queryParams["page"] = 1;
    }
    if (queryParams["pageSize"] === undefined || queryParams["pageSize"] === null) {
      queryParams["pageSize"] = 50;
    }

    return this.http.get<T[]>(this.url, { params: this.toParams(queryParams) });
  }

  GetById(id: TId): Observable<T> {
    return this.http.get<T>(`${this.url}/${id}`);
  }

  Create(createDto: TCreate): Observable<T> {
    return this.http.post<T>(this.url, createDto);
  }

  Update(id: TId, updateDto: TUpdate): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, updateDto);
  }

  Remove(id: TId): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  private toParams(params?: QueryParams): HttpParams | undefined {
    if (!params) return undefined;

    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      httpParams = httpParams.set(key, String(value));
    });

    return httpParams;
  }
}
