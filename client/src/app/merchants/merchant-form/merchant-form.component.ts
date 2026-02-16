import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MerchantDto } from '../../api/api-client.generated';

export const MERCHANT_CATEGORIES = ['Retail', 'Food', 'Services'] as const;

@Component({
  selector: 'app-merchant-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './merchant-form.component.html',
  styleUrl: './merchant-form.component.scss'
})
export class MerchantFormComponent implements OnChanges {
  @Input() merchant: MerchantDto | null = null;
  @Input() visible = false;
  @Input() saving = false;

  @Output() save = new EventEmitter<{ name: string; email: string; category: string }>();
  @Output() close = new EventEmitter<void>();

  form: FormGroup;
  categories = MERCHANT_CATEGORIES;

  get isEditMode(): boolean {
    return this.merchant !== null;
  }

  get title(): string {
    return this.isEditMode ? 'Edit Merchant' : 'Add Merchant';
  }

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      category: ['', [Validators.required]]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible) {
      if (this.merchant) {
        this.form.patchValue({
          name: this.merchant.name,
          email: this.merchant.email,
          category: this.merchant.category
        });
      } else {
        this.form.reset({ name: '', email: '', category: '' });
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.save.emit(this.form.value);
  }

  onClose(): void {
    this.close.emit();
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required']) return `${this.capitalize(field)} is required.`;
    if (control.errors['email']) return 'Please enter a valid email address.';
    if (control.errors['maxlength']) return `${this.capitalize(field)} must not exceed ${control.errors['maxlength'].requiredLength} characters.`;

    return '';
  }

  private capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}
