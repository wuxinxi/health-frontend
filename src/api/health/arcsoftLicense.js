import request from '@/utils/request';

const V5 = 5;

function invalidResponse() {
  const error = new Error('Unexpected ArcSoft license API response');
  error.messageKey = 'arcsoftConfirmation.invalidResponse';
  return error;
}

function requireSuccess(response) {
  if (!response || typeof response !== 'object' || Array.isArray(response) || response.code !== 200) {
    throw invalidResponse();
  }
  return response;
}

export async function getArcSoftLicense(devicePk, { silentError = false } = {}) {
  const response = requireSuccess(await request({
    url: `/health/device/${devicePk}/arcsoft-license/${V5}`,
    method: 'get',
    params: { _t: Date.now() },
    silentError
  }));
  // 后端无绑定时省略 data；非空数据必须是有效的授权记录。
  const binding = response.data;
  if (binding != null && (typeof binding !== 'object' || Array.isArray(binding)
      || !/^[1-9]\d*$/.test(String(binding.id)) || typeof binding.maskedKey !== 'string')) {
    throw invalidResponse();
  }
  return response;
}

export function listAvailableArcSoftLicenses(params) {
  return request({ url: '/health/device/arcsoft-license/available', method: 'get', params });
}

export async function unbindArcSoftLicense(devicePk, licenseId) {
  return requireSuccess(await request({
    url: `/health/device/${devicePk}/arcsoft-license/${V5}`,
    method: 'delete',
    params: { licenseId }
  }));
}
