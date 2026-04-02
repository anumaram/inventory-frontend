import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  text: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private subject = new Subject<ToastMessage>();
  private counter = 0;

  get stream() {
    return this.subject.asObservable();
  }

  show(text: string, type: ToastType = 'info') {
    this.subject.next({ id: ++this.counter, text, type });
  }

  success(text: string) {
    this.show(text, 'success');
  }

  error(text: string) {
    this.show(text, 'error');
  }
}
