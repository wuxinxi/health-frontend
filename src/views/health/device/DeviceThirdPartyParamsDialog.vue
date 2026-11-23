<template>
  <el-dialog :model-value="open" :title="$t('device.thirdPartyParams')" width="min(480px, 92vw)"
    append-to-body destroy-on-close :close-on-click-modal="false" @update:model-value="emit('update:open', $event)">
    <el-form label-position="top" @submit.prevent="confirm">
      <el-form-item :label="$t('device.integrationProject')">
        <el-select v-model="integrationCode" class="project-select" :placeholder="$t('device.integrationProjectNone')"
          @change="selectProject">
          <el-option :label="$t('device.integrationProjectNone')" value="" />
          <el-option v-for="project in DEVICE_THIRD_PARTY_PROJECTS" :key="project.code"
            :label="$t(project.labelKey)" :value="project.code" />
        </el-select>
      </el-form-item>

      <el-form-item v-for="field in fields" :key="field.key" :label="$t(field.labelKey)">
        <el-input v-model="draft[field.key]" :placeholder="$t(field.placeholderKey)"
          :maxlength="field.maxLength" clearable />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="emit('update:open', false)">{{ $t('common.cancel') }}</el-button>
      <el-button type="primary" @click="confirm">{{ $t('views.confirm') }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { DEVICE_THIRD_PARTY_PROJECTS } from '@/utils/deviceThirdPartyProjects';

const props = defineProps({
  open: Boolean,
  configuration: { type: Object, default: null },
});
const emit = defineEmits(['update:open', 'confirm']);
const integrationCode = ref('');
const draft = ref({});
const fields = computed(() =>
  DEVICE_THIRD_PARTY_PROJECTS.find(project => project.code === integrationCode.value)?.fields ?? []
);

watch(() => props.open, open => {
  if (open) {
    integrationCode.value = props.configuration?.integrationCode ?? '';
    selectProject(integrationCode.value);
  }
});

function selectProject(code) {
  const savedParams = props.configuration?.integrationCode === code ? props.configuration?.params : null;
  draft.value = Object.fromEntries(fields.value.map(({ key }) => [key, savedParams?.[key] ?? '']));
}

function confirm() {
  const entries = fields.value.map(({ key }) => [key, (draft.value[key] ?? '').trim()]);
  const params = Object.fromEntries(entries.filter(([, value]) => value !== ''));
  emit('confirm', integrationCode.value ? { integrationCode: integrationCode.value, params } : null);
  emit('update:open', false);
}
</script>

<style scoped>
.project-select {
  width: 100%;
}
</style>
