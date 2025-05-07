<template>
    <div class="app-container">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>健康档案历史记录</span>
          </div>
        </template>
        <el-timeline>
          <el-timeline-item
            v-for="(item, index) in historyList"
            :key="index"
            :timestamp="item.checkTime"
            placement="top"
          >
            <el-card>
              <h4>{{ item.title }}</h4>
              <p>{{ item.summary }}</p>
              <el-button type="primary" size="small" @click="goToDetail(item)">查看详情</el-button>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>
  </template>
  
  <script setup name="HealthHistory">
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';
  
  const router = useRouter();
  
  const historyList = ref([
    {
      id: '1',
      type: 'bf', // 血脂
      title: '血脂检查',
      checkTime: '2023-10-26 08:30',
      summary: '总胆固醇: 5.2 mmol/L, 甘油三酯: 1.5 mmol/L',
      archiveId: 'archive_id_1' // 模拟的档案ID
    },
    {
      id: '2',
      type: 'bp', // 血压
      title: '血压测量',
      checkTime: '2023-10-25 14:00',
      summary: '收缩压: 120 mmHg, 舒张压: 80 mmHg',
      archiveId: 'archive_id_1'
    },
    {
      id: '3',
      type: 'bs', // 血糖
      title: '血糖检测',
      checkTime: '2023-10-24 09:00',
      summary: '空腹血糖: 5.8 mmol/L',
      archiveId: 'archive_id_1'
    },
    {
      id: '4',
      type: 'scl90', // SCL-90
      title: 'SCL-90症状自评',
      checkTime: '2023-10-23 10:00',
      summary: '总分: 120, 阳性项目数: 10',
      archiveId: 'archive_id_1'
    }
  ]);
  
  function goToDetail(item) {
    // 根据 item.type 导航到不同的详情页
    // 例如: /health/details/bf/:id?ARCHIVE=xxx
    // ARCHIVE 需要 base64 编码
    const archiveQuery = btoa(item.archiveId);
    router.push(`/health/details/${item.type}/${item.id}?ARCHIVE=${archiveQuery}`);
  }
  </script>
  
  <style scoped>
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  </style>