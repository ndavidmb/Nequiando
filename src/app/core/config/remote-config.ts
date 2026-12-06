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
import { app } from './firebase.config';

let remoteConfig: RemoteConfig | null = null;

export async function initializeRemoteConfig(app: FirebaseApp): Promise<RemoteConfig | null> {
  if (!(await isSupported())) {
    console.warn('Firebase Remote Config no está soportado en este entorno.');
    return null;
  }

  remoteConfig = getRemoteConfig(app);

  const settings: RemoteConfigSettings = {
    fetchTimeoutMillis: 60_000,
    minimumFetchIntervalMillis: process.env['NODE_ENV'] === 'development' ? 60_000 : 3_600_000,
  };

  remoteConfig.settings = settings;
  remoteConfig.defaultConfig = {
    maintenance_mode: false,
  };

  await refreshRemoteConfig();

  return remoteConfig;
}

export async function refreshRemoteConfig(): Promise<boolean> {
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

export function getRemoteConfigValue(key: string): Value | null {
  if (!remoteConfig) {
    return null;
  }

  return getValue(remoteConfig, key);
}

export function getRemoteConfigBoolean(key: string): boolean {
  return getRemoteConfigValue(key)?.asBoolean() ?? false;
}

export function getRemoteConfigNumber(key: string): number {
  return getRemoteConfigValue(key)?.asNumber() ?? 0;
}

export function getRemoteConfigString(key: string): string {
  return getRemoteConfigValue(key)?.asString() ?? '';
}

// Inicializar el remote config
initializeRemoteConfig(app);
