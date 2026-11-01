/** 正式默认场景为体检；岗检必须由后台明确配置。 */
export const DEFAULT_DEVICE_BUSINESS_SCENE = 'HEALTH_CHECK';

/** 整机业务场景选项，与设备硬件类型和功能模块权限独立。 */
export const DEVICE_BUSINESS_SCENES = Object.freeze([
  { value: 'HEALTH_CHECK', labelKey: 'device.sceneHealthCheck', type: 'success' },
  { value: 'PRE_SHIFT', labelKey: 'device.scenePreShift', type: 'primary' },
  { value: 'DASHBOARD', labelKey: 'device.sceneDashboard', type: 'warning' },
  { value: 'OTHER', labelKey: 'device.sceneOther', type: 'info' },
]);

/**
 * 兼容旧接口空字段，同时保留未知编码，避免界面误显示成体检。
 * @param {string|null|undefined} value 接口返回的业务场景编码。
 * @returns {string} 场景编码，空值返回体检。
 */
export function normalizeDeviceBusinessScene(value) {
  return value?.trim() || DEFAULT_DEVICE_BUSINESS_SCENE;
}
