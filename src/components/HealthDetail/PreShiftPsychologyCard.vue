<template>
  <section
    v-if="result"
    class="psychology-card"
    :class="{ 'is-skipped': result.skipped }"
  >
    <header class="psychology-header">
      <h3>
        <el-icon><Cpu /></el-icon>{{ $t("preShift.psychology.title") }}
      </h3>
      <span
        >{{ $t("preShift.psychology.dimensions") }} · 0–100
        {{ $t("preShift.psychology.points") }}</span
      >
    </header>
    <div class="psychology-body">
      <div class="psychology-conclusion">
        <div
          class="conclusion-orbit"
          :class="{ 'is-unavailable': !result.available }"
        >
          <div class="conclusion-core">
            <small>{{ $t("preShift.psychology.conclusion") }}</small>
            <strong>{{
              result.skipped
                ? $t("preShift.status.skipped")
                : result.available
                  ? result.conclusion
                  : $t("preShift.psychology.unavailable")
            }}</strong>
          </div>
        </div>
        <small v-if="!result.skipped" class="conclusion-note">{{
          $t("preShift.psychology.note")
        }}</small>
      </div>
      <ResidentSpectrum
        v-if="result.available"
        :spectrum="result.dimensions"
        compact
      />
      <p v-else class="unavailable-hint">
        {{
          $t(
            result.skipped
              ? "preShift.skippedHint"
              : "preShift.psychology.unavailableHint",
          )
        }}
      </p>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { Cpu } from "@element-plus/icons-vue";
import ResidentSpectrum from "@/views/health/details/stressFatigue/components/ResidentSpectrum.vue";
import { buildPreShiftPsychology } from "@/utils/preShiftPsychology";

// 网站和 H5 使用同一结果卡；仅呈现本轮关联结果，不另行查询历史或重新分析。
const props = defineProps({ record: { type: Object, default: () => ({}) } });
const result = computed(() => buildPreShiftPsychology(props.record));
</script>

<style scoped lang="scss">
.psychology-card {
  container-type: inline-size;
  margin-top: 20px;
  padding: 22px;
  border: 1px solid #b9dfe9;
  border-radius: 20px;
  background: linear-gradient(112deg, #f9feff, #f0fafd 60%, #f5f2fe);
  color: #17354b;
}
.psychology-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 18px;
  border-bottom: 1px solid #cbe3ec;
  h3 {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    font-size: 18px;
    font-weight: 500;
  }
  .el-icon {
    box-sizing: content-box;
    padding: 8px;
    border-radius: 12px;
    background: #eeebfa;
    color: #7868d8;
  }
  > span {
    color: #688291;
    font-size: 13px;
  }
}
.psychology-body {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  gap: 32px;
  align-items: center;
  padding-top: 24px;
}
.psychology-conclusion {
  display: grid;
  justify-items: center;
  gap: 16px;
  min-width: 0;
  text-align: center;
}
.conclusion-orbit {
  display: grid;
  place-items: center;
  width: 212px;
  height: 212px;
  border-radius: 50%;
  background: conic-gradient(
    from 125deg,
    #0fa9c5,
    #7767d9 80%,
    #dcebf1 80% 100%
  );
  &.is-unavailable {
    background: #dcebf1;
  }
}
.conclusion-core {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 200px;
  height: 200px;
  padding: 18px;
  border-radius: 50%;
  background: #fff;
  small {
    color: #688291;
    font-size: 12px;
  }
  strong {
    font-size: 24px;
    font-weight: 500;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
}
.is-unavailable strong {
  color: #8491a5;
}
.conclusion-note {
  color: #688291;
  font-size: 12px;
  line-height: 1.5;
}
.unavailable-hint {
  margin: 0;
  color: #688291;
  font-size: 14px;
  line-height: 1.7;
}
@container (max-width: 1050px) {
  .psychology-body {
    grid-template-columns: 210px minmax(0, 1fr);
    gap: 24px;
  }
  .conclusion-orbit {
    width: 190px;
    height: 190px;
  }
  .conclusion-core {
    width: 178px;
    height: 178px;
    strong {
      font-size: 21px;
    }
  }
}
@container (max-width: 650px) {
  .psychology-body {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
}
@media (max-width: 600px) {
  .psychology-card {
    padding: 18px 14px;
  }
  .psychology-header {
    gap: 8px;
    h3 {
      font-size: 16px;
    }
    > span {
      font-size: 12px;
    }
  }
}
</style>
