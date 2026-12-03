import { DEFAULT_HOME_PATH } from '@vben/constants';

/** 本应用首页。不修改共享包里的 DEFAULT_HOME_PATH。 */
export const APP_HOME_PATH = '/agent/workbench';

const LEGACY_HOME_PATHS = new Set([
  '/demos/ant-design',
  '/workspace',
  DEFAULT_HOME_PATH,
]);

export function resolveAppHome(homePath?: string) {
  const path = homePath?.split('?')[0];
  if (!path || LEGACY_HOME_PATHS.has(path)) {
    return APP_HOME_PATH;
  }
  return homePath;
}

export function isLegacyEntry(path: string) {
  return LEGACY_HOME_PATHS.has(path);
}
