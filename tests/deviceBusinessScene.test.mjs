import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_DEVICE_BUSINESS_SCENE,
  DEVICE_BUSINESS_SCENES,
  normalizeDeviceBusinessScene,
} from '../src/utils/deviceBusinessScene.js';

test('旧接口空值保持体检，岗检必须显式配置', () => {
  assert.equal(DEFAULT_DEVICE_BUSINESS_SCENE, 'HEALTH_CHECK');
  for (const value of [undefined, null, '', '  ']) {
    assert.equal(normalizeDeviceBusinessScene(value), 'HEALTH_CHECK');
  }
  assert.equal(normalizeDeviceBusinessScene(' PRE_SHIFT '), 'PRE_SHIFT');
});

test('预留其他场景，未知值不伪装成体检', () => {
  assert.deepEqual(DEVICE_BUSINESS_SCENES.map(scene => scene.value), [
    'HEALTH_CHECK', 'PRE_SHIFT', 'DASHBOARD', 'OTHER',
  ]);
  assert.equal(normalizeDeviceBusinessScene('OTHER'), 'OTHER');
  assert.equal(normalizeDeviceBusinessScene('FUTURE'), 'FUTURE');
});
