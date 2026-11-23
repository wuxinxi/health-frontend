/**
 * 设备可选的第三方接入项目与各项目的配置字段。
 */
export const DEVICE_THIRD_PARTY_PROJECTS = Object.freeze([
  {
    code: 'RUGAO_HEALTH_COMMISSION',
    labelKey: 'device.projectRugaoHealthCommission',
    fields: [
      {
        key: 'organizationId',
        labelKey: 'device.regionOrganizationId',
        placeholderKey: 'device.regionOrganizationIdPlaceholder',
        maxLength: 64,
      },
    ],
  },
]);
