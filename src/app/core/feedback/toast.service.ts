import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

/** Confirmaciones de marca: abajo, encima de la barra flotante, fondo ink y 2 s. Solo una a la vez. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toasts = inject(ToastController);
  private current: HTMLIonToastElement | null = null;

  async show(message: string): Promise<void> {
    const previous = this.current;
    const toast = await this.toasts.create({
      message,
      duration: 2000,
      position: 'bottom',
      cssClass: 'app-toast',
    });
    this.current = toast;
    await previous?.dismiss();
    await toast.present();
  }
}
