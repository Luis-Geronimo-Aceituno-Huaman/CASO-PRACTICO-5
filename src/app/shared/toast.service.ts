import { Injectable, signal } from '@angular/core';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  variant: ToastVariant;
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly messages = signal<ToastMessage[]>([]);
  private counter = 0;

  show(text: string, variant: ToastVariant = 'success', ms = 3000): void {
    const id = ++this.counter;
    this.messages.update((arr) => [...arr, { id, variant, text }]);
    setTimeout(() => this.dismiss(id), ms);
  }

  success(text: string) { this.show(text, 'success'); }
  error(text: string) { this.show(text, 'error'); }
  info(text: string) { this.show(text, 'info'); }

  dismiss(id: number): void {
    this.messages.update((arr) => arr.filter((m) => m.id !== id));
  }
}
