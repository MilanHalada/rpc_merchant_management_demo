import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  MerchantsClient,
  PagedResultOfMerchantDto,
  MerchantDto,
  CreateMerchantRequest,
  UpdateMerchantRequest
} from '../api/api-client.generated';

@Injectable({
  providedIn: 'root'
})
export class MerchantService {

  constructor(private client: MerchantsClient, private http: HttpClient) {}

  getMerchants(
    page: number = 1,
    pageSize: number = 10,
    category?: string,
    search?: string
  ): Observable<PagedResultOfMerchantDto> {
    return this.client.merchants_GetAll(category, search, page, pageSize);
  }

  getMerchant(id: number): Observable<MerchantDto> {
    return this.client.merchants_GetById(id);
  }

  createMerchant(request: CreateMerchantRequest): Observable<MerchantDto> {
    return this.client.merchants_Create(request);
  }

  updateMerchant(id: number, request: UpdateMerchantRequest): Observable<MerchantDto> {
    return this.client.merchants_Update(id, request);
  }

  deleteMerchant(id: number): Observable<void> {
    return this.client.merchants_Delete(id);
  }

  seedMerchants(count: number = 50): Observable<{ created: number; requested: number }> {
    const params = new HttpParams().set('count', count.toString());
    return this.http.post<{ created: number; requested: number }>('/api/merchants/seed', null, { params });
  }
}
