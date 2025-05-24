<template>
    <div class="app-container">
      <el-card v-loading="loading">
        <template #header>
          <div class="card-header">
            <span>健康档案历史记录</span>
          </div>
        </template>
        <el-timeline v-if="historyList.length > 0">
          <el-timeline-item
            v-for="(item, index) in historyList"
            :key="index"
            :timestamp="item.checkupDate"
            placement="top"
          >
            <el-card>
              <h4>{{ deviceTypeTitle(item.checkType) }}</h4>
              <p>{{ getContentSummary(item.content) }}</p>
              <el-button type="primary" size="small" @click="naviagateToDetail(item)">{{ $t('common.viewDetail') }}</el-button>
            </el-card>
          </el-timeline-item>
        </el-timeline>
        <el-empty v-else-if="!loading" :description="$t('index.noData')" :image-size="200"></el-empty>
      </el-card>
    </div>
  </template>
  
  <script setup name="HealthHistory">
  import { ref, onMounted } from 'vue';
  import { getHistoryList } from '@/api/health/history';
  import { getCheckupDetailPath } from '@/config/checkupRoutes'
  import { deviceTypeTitle } from '@/language';
  import { getContentSummary } from '@/utils/checkups'
  const { proxy } = getCurrentInstance();
  import { useRoute } from 'vue-router'
  const route = useRoute()

  const loading = ref(true);
  const historyList = ref([]);

  onMounted(() => {
    fetchHistoryData();
  })
  
  function fetchHistoryData() {
    loading.value = true;
    // 获取路由path 参数
    const archiveId = route.params.id
    const query = {
      archiveId: archiveId
    };
    getHistoryList(query).then((response) => {
      historyList.value = response.rows || [];
      loading.value = false;
    }).catch(() => {
      loading.value = false;
    });
  }

  function naviagateToDetail(item) {
  const id = item.checkupId
  const archiveId = btoa(route.params.id)
  const userId = btoa(route.params.userId)
  const checkType = item.checkType

  const routePath = getCheckupDetailPath(checkType, id)
  if (!routePath) {
    proxy.$modal.msgError(i18n.global.t('checkups.unknownCheckupType'))
    return
  }
  
  proxy.$router.push({
    path: routePath, 
    query: { USER: userId, ARCHIVE: archiveId }
  })
}
  </script>
  
  <style scoped>
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  </style>