import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { MerchantService } from '../services/merchant.service';
import { ToastService } from '../shared/toast/toast.service';
import {
  MerchantDto,
  CreateMerchantRequest,
  UpdateMerchantRequest,
  PagedResultOfMerchantDto
} from '../api/api-client.generated';
import { MerchantTableComponent } from './merchant-table/merchant-table.component';
import { MerchantFormComponent } from './merchant-form/merchant-form.component';

export const MERCHANT_CATEGORIES = ['Retail', 'Food', 'Services'] as const;

@Component({
  selector: 'app-merchants',
  standalone: true,
  imports: [CommonModule, FormsModule, MerchantTableComponent, MerchantFormComponent],
  templateUrl: './merchants.component.html',
  styleUrl: './merchants.component.scss'
})
export class MerchantsComponent implements OnInit, OnDestroy {
  pagedResult: PagedResultOfMerchantDto | null = null;
  loading = false;
  saving = false;
  searchTerm = '';
  selectedCategory = '';
  categories = MERCHANT_CATEGORIES;
  currentPage = 1;
  pageSize = 10;
  showModal = false;
  editingMerchant: MerchantDto | null = null;
  showDeleteConfirm = false;
  deletingMerchant: MerchantDto | null = null;
  showSeedDialog = false;
  seedCount = 50;
  seeding = false;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private merchantService: MerchantService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(search => {
      this.searchTerm = search;
      this.currentPage = 1;
      this.loadMerchants();
    });

    this.loadMerchants();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadMerchants(): void {
    this.loading = true;
    this.merchantService.getMerchants(
      this.currentPage,
      this.pageSize,
      this.selectedCategory || undefined,
      this.searchTerm || undefined
    ).pipe(takeUntil(this.destroy$))
    .subscribe({
      next: result => {
        this.pagedResult = result;
        this.loading = false;
      },
      error: err => {
        this.toastService.error('Failed to load merchants.');
        this.loading = false;
        console.error(err);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  onCategoryChange(): void {
    this.currentPage = 1;
    this.loadMerchants();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadMerchants();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadMerchants();
  }

  openAddModal(): void {
    this.editingMerchant = null;
    this.showModal = true;
  }

  openEditModal(merchant: MerchantDto): void {
    this.editingMerchant = merchant;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingMerchant = null;
  }

  onSave(data: { name: string; email: string; category: string }): void {
    this.saving = true;

    if (this.editingMerchant) {
      const request = new UpdateMerchantRequest({ name: data.name, email: data.email, category: data.category });
      this.merchantService.updateMerchant(this.editingMerchant.id!, request)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toastService.success('Merchant updated successfully.');
            this.saving = false;
            this.closeModal();
            this.loadMerchants();
          },
          error: err => {
            const msg = err.detail || err.message || 'Failed to update merchant.';
            this.toastService.error(msg);
            this.saving = false;
          }
        });
    } else {
      const request = new CreateMerchantRequest({ name: data.name, email: data.email, category: data.category });
      this.merchantService.createMerchant(request)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toastService.success('Merchant created successfully.');
            this.saving = false;
            this.closeModal();
            this.currentPage = 1;
            this.loadMerchants();
          },
          error: err => {
            const msg = err.detail || err.message || 'Failed to create merchant.';
            this.toastService.error(msg);
            this.saving = false;
          }
        });
    }
  }

  confirmDelete(merchant: MerchantDto): void {
    this.deletingMerchant = merchant;
    this.showDeleteConfirm = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
    this.deletingMerchant = null;
  }

  executeDelete(): void {
    if (!this.deletingMerchant) return;

    this.merchantService.deleteMerchant(this.deletingMerchant.id!)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastService.success('Merchant deleted successfully.');
          this.showDeleteConfirm = false;
          this.deletingMerchant = null;
          this.loadMerchants();
        },
        error: () => {
          this.toastService.error('Failed to delete merchant.');
          this.showDeleteConfirm = false;
          this.deletingMerchant = null;
        }
      });
  }

  openSeedDialog(): void {
    this.seedCount = 50;
    this.showSeedDialog = true;
  }

  closeSeedDialog(): void {
    this.showSeedDialog = false;
  }

  executeSeed(): void {
    this.seeding = true;
    this.merchantService.seedMerchants(this.seedCount)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: result => {
          this.toastService.success(`Generated ${result.created} merchants (${result.requested} requested).`);
          this.seeding = false;
          this.closeSeedDialog();
          this.currentPage = 1;
          this.loadMerchants();
        },
        error: () => {
          this.toastService.error('Failed to generate random data.');
          this.seeding = false;
        }
      });
  }
}
