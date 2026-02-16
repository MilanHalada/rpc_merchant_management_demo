import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MerchantDto, PagedResultOfMerchantDto } from '../../api/api-client.generated';

@Component({
  selector: 'app-merchant-table',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './merchant-table.component.html',
  styleUrl: './merchant-table.component.scss'
})
export class MerchantTableComponent {
  @Input() pagedResult: PagedResultOfMerchantDto | null = null;
  @Input() loading = false;

  @Output() edit = new EventEmitter<MerchantDto>();
  @Output() delete = new EventEmitter<MerchantDto>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  pageSizes = [5, 10, 25, 50];

  get startItem(): number {
    if (!this.pagedResult || this.pagedResult.totalCount === 0) return 0;
    return (this.pagedResult.page! - 1) * this.pagedResult.pageSize! + 1;
  }

  get endItem(): number {
    if (!this.pagedResult) return 0;
    return Math.min(this.pagedResult.page! * this.pagedResult.pageSize!, this.pagedResult.totalCount!);
  }

  get pages(): number[] {
    if (!this.pagedResult) return [];
    const totalPages = this.pagedResult.totalPages!;
    const current = this.pagedResult.page!;
    const pages: number[] = [];

    let start = Math.max(1, current - 2);
    let end = Math.min(totalPages, current + 2);

    if (end - start < 4) {
      if (start === 1) {
        end = Math.min(totalPages, start + 4);
      } else {
        start = Math.max(1, end - 4);
      }
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  onPageChange(page: number): void {
    if (this.pagedResult && page >= 1 && page <= this.pagedResult.totalPages!) {
      this.pageChange.emit(page);
    }
  }

  onPageSizeChange(event: Event): void {
    const size = +(event.target as HTMLSelectElement).value;
    this.pageSizeChange.emit(size);
  }

  onEdit(merchant: MerchantDto): void {
    this.edit.emit(merchant);
  }

  onDelete(merchant: MerchantDto): void {
    this.delete.emit(merchant);
  }
}
