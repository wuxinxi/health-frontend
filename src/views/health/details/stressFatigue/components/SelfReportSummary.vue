<template>
  <section v-if="selfReport?.statusLabel" class="self-report-summary" aria-label="问卷自评">
    <div class="self-report-icon" aria-hidden="true">✦</div>
    <div class="self-report-copy">
      <span>问卷自评 · 独立信息</span>
      <strong>{{ selfReport.statusLabel }}</strong>
      <p>反映您填写的近期感受，不参与上方的视频状态观察判定，也不代表心理诊断。</p>
    </div>
    <div v-if="selfReport.totalScore !== null && selfReport.maxScore !== null" class="self-report-score">
      <b>{{ selfReport.totalScore }}</b><span>/ {{ selfReport.maxScore }} 分</span>
    </div>
  </section>
</template>

<script setup>
defineProps({ selfReport: { type: Object, default: () => ({}) } })
</script>

<style scoped>
.self-report-summary {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 16px 0 26px;
  padding: 18px 22px;
  border: 1px solid #cee4f2;
  border-radius: 18px;
  background: linear-gradient(115deg, #f7fcff, #f6f8ff);
  color: #233b51;
}
.self-report-icon {
  display: grid;
  place-items: center;
  flex: 0 0 42px;
  height: 42px;
  border-radius: 50%;
  background: #e6f4fb;
  color: #198cad;
  font-size: 24px;
}
.self-report-copy { flex: 1; min-width: 0; }
.self-report-copy span { display: block; color: #467389; font-size: 12px; letter-spacing: .04em; }
.self-report-copy strong { display: block; margin: 3px 0; font-size: 19px; }
.self-report-copy p { margin: 0; color: #677d8e; font-size: 13px; line-height: 1.5; }
.self-report-score { display: flex; align-items: baseline; gap: 4px; white-space: nowrap; color: #347996; }
.self-report-score b { font-size: 24px; }
.self-report-score span { font-size: 12px; }
@media (max-width: 640px) {
  .self-report-summary { padding: 15px; gap: 11px; }
  .self-report-score b { font-size: 20px; }
}
</style>
