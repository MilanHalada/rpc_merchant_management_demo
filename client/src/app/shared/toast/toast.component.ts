import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1080;">
      @for (toast of (toastService.toasts$ | async); track toast.id) {
        <div class="toast show align-items-center border-0"
             [class.text-bg-success]="toast.type === 'success'"
             [class.text-bg-danger]="toast.type === 'error'"
             [class.text-bg-warning]="toast.type === 'warning'"
             [class.text-bg-info]="toast.type === 'info'"
             role="alert">
          <div class="d-flex">
            <div class="toast-body">{{ toast.message }}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto"
                    (click)="toastService.remove(toast.id)"></button>
          </div>
        </div>
      }
    </div>
  `
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
