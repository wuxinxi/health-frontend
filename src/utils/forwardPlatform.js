/**
 * A platform change clears the destination and AI opt-in so the new recipient must be adapted explicitly.
 * @param {object} form Current device configuration.
 * @param {number|null|string} platformId Selected platform, or an empty selection for RSA.
 * @returns {object} Device configuration with its destination cleared and AI forwarding disabled.
 */
export function switchForwardPlatform(form, platformId) {
  return { ...form, forwardPlatformId: platformId || null, forwardUrl: null, forwardAiFlag: 0 }
}

/**
 * @param {number} status Persisted shared delivery state; 3 is a platform processing lease.
 * @returns {number} Existing UI category, preserving the original filter values.
 */
export function normalizeForwardStatus(status) {
  return status === 3 ? -1 : status
}
