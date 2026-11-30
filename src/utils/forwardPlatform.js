/**
 * A platform change starts a new route; an old destination must never receive the new credentials.
 * @param {object} form Current device configuration.
 * @param {number|null|string} platformId Selected platform, or an empty selection for RSA.
 * @returns {object} Device configuration with an explicitly cleared destination override.
 */
export function switchForwardPlatform(form, platformId) {
  return { ...form, forwardPlatformId: platformId || null, forwardUrl: null }
}

/**
 * @param {number} status Persisted shared delivery state; 3 is a platform processing lease.
 * @returns {number} Existing UI category, preserving the original filter values.
 */
export function normalizeForwardStatus(status) {
  return status === 3 ? -1 : status
}
