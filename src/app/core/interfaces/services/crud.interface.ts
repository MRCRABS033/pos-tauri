import { Observable } from "rxjs";

export interface CrudServiceInterface<T, TId, TCreate, TUpdate> {
  Create(create: TCreate): Observable<T>;
  Update(id: TId, update: TUpdate): Observable<T>;
  GetById(id: TId): Observable<T>;
  Remove(id: TId): Observable<void>;
  GetAll(params?: Record<string, string | number | boolean | null | undefined>): Observable<T[]>;
}
