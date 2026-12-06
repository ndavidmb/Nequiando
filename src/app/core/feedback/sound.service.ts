import { Injectable } from '@angular/core';

export type Sound = 'taskCompleted';

/** Archivos en src/assets/sounds/: se empaquetan en www, así que suenan sin red en Cordova. */
const SOURCES: Record<Sound, string> = {
  taskCompleted: 'assets/sounds/awo.mp3',
};

/** Efectos de sonido de la app. Cada sonido se carga una sola vez y se reutiliza. */
@Injectable({ providedIn: 'root' })
export class SoundService {
  private readonly cache = new Map<Sound, HTMLAudioElement>();

  play(sound: Sound): void {
    const audio = this.audio(sound);
    audio.currentTime = 0; // si se completan dos tareas seguidas, vuelve a sonar desde el inicio
    // El navegador puede bloquear el audio (sin interacción previa o en modo silencio): no es un error de la app.
    audio.play()?.catch(() => undefined);
  }

  private audio(sound: Sound): HTMLAudioElement {
    let audio = this.cache.get(sound);
    if (!audio) {
      audio = new Audio(SOURCES[sound]);
      audio.preload = 'auto';
      this.cache.set(sound, audio);
    }
    return audio;
  }
}
