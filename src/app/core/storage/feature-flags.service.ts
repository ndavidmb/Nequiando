import { Injectable, signal } from '@angular/core';
import type { FirebaseApp } from 'firebase/app';
import type { RemoteConfig, RemoteConfigSettings, Value } from 'firebase/remote-config';
import { fetchAndActivate, getRemoteConfig, getValue, isSupported } from 'firebase/remote-config';

import { app } from '../config/firebase.config';

@Injectable({ providedIn: 'root' })
export class FeatureFlagsService {
  remoteConfig = signal<RemoteConfig | null>(null);

  flags = signal({
    maintenance_mode: false,
  });

  constructor() {}

  async setup() {
    await this.#initializeRemoteConfig(app);
  }

  async #initializeRemoteConfig(app: FirebaseApp): Promise<void> {
    if (!(await isSupported())) {
      console.warn('Firebase Remote Config no está soportado en este entorno.');
      return;
    }

    const remoteConfig = getRemoteConfig(app);

    const settings: RemoteConfigSettings = {
      fetchTimeoutMillis: 60_000,
      minimumFetchIntervalMillis: 60_000,
    };

    remoteConfig.settings = settings;
    remoteConfig.defaultConfig = {
      maintenance_mode: false,
    };

    await this.#refreshRemoteConfig(remoteConfig);
    this.remoteConfig.set(remoteConfig);
    this.flags.update(() => ({
      maintenance_mode: this.#getRemoteConfigBoolean('maintenance_mode'),
    }));
  }

  async #refreshRemoteConfig(remoteConfig: RemoteConfig): Promise<boolean> {
    if (!remoteConfig) {
      throw new Error('Remote Config no ha sido inicializado.');
    }

    try {
      return await fetchAndActivate(remoteConfig);
    } catch (error) {
      console.error('Error al actualizar Firebase Remote Config:', error);
      return false;
    }
  }

  #getRemoteConfigValue(key: string): Value | null {
    if (!this.remoteConfig()) {
      return null;
    }

    return getValue(this.remoteConfig()!, key);
  }

  #getRemoteConfigBoolean(key: string): boolean {
    return this.#getRemoteConfigValue(key)?.asBoolean() ?? false;
  }
}
