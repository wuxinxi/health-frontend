<template>
  <div class="app-container">

    <div class="health-report">

      <!-- 封面 -->
      <ReportCover />



    </div>
  </div>
</template>

<script setup>
import useTagsViewStore from '@/store/modules/tagsView';
import { onMounted } from 'vue';
import ReportCover from './components/ReportCover.vue';
const { proxy } = getCurrentInstance();
const tagsViewStore = useTagsViewStore()
onMounted(() => {
  tagsViewStore.updateVisitedView({
    path: proxy.$route.path,
    title: "new tiot"
  })
})
</script>

<style scoped>
.app-container {
  padding: 20px;
  min-height: 100vh;
}

.health-report {
  background: white;
  padding: 40px;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  max-width: 1000px;
  margin: 0 auto;
}
</style>