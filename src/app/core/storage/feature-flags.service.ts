import { Injectable, signal } from '@angular/core';
import { FirebaseApp } from 'firebase/app';
import {
  fetchAndActivate,
  getRemoteConfig,
  getValue,
  isSupported,
  RemoteConfig,
  RemoteConfigSettings,
  Value,
} from 'firebase/remote-config';
import { app } from '../config/firebase.config';

@Injectable({ providedIn: 'root' })
export class FeatureFlagsService {
  #remoteConfig: RemoteConfig | null = null;

  flags = signal({
    maintenance_mode: this.#getRemoteConfigBoolean('maintenance_mode'),
  });

  constructor() {}

  setup() {
    this.#initializeRemoteConfig(app);
  }

  async #initializeRemoteConfig(app: FirebaseApp): Promise<RemoteConfig | null> {
    if (!(await isSupported())) {
      console.warn('Firebase Remote Config no está soportado en este entorno.');
      return null;
    }

    this.#remoteConfig = getRemoteConfig(app);

    const settings: RemoteConfigSettings = {
      fetchTimeoutMillis: 60_000,
      minimumFetchIntervalMillis: 60_000,
    };

    this.#remoteConfig.settings = settings;
    this.#remoteConfig.defaultConfig = {
      maintenance_mode: false,
    };

    await this.#refreshRemoteConfig();

    return this.#remoteConfig;
  }

  async #refreshRemoteConfig(): Promise<boolean> {
    if (!this.#remoteConfig) {
      throw new Error('Remote Config no ha sido inicializado.');
    }

    try {
      return await fetchAndActivate(this.#remoteConfig);
    } catch (error) {
      console.error('Error al actualizar Firebase Remote Config:', error);
      return false;
    }
  }

  #getRemoteConfigValue(key: string): Value | null {
    if (!this.#remoteConfig) {
      return null;
    }

    return getValue(this.#remoteConfig, key);
  }

  #getRemoteConfigBoolean(key: string): boolean {
    return this.#getRemoteConfigValue(key)?.asBoolean() ?? false;
  }
}
