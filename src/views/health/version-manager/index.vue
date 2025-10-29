<template>
  <div class="app-container">
    <el-card class="box-card">
      <div class="filter-container">
        <el-input
          v-model="searchQuery"
          placeholder="搜索版本号、更新日志或标题"
          style="width: 200px;"
          class="filter-item"
          @keyup.enter="handleFilter"
        />
        <el-button class="filter-item" type="primary" icon="el-icon-search" @click="handleFilter">
          搜索
        </el-button>
        <el-button
          class="filter-item"
          style="margin-left: 10px;"
          type="primary"
          icon="el-icon-edit"
          @click="handleCreate"
        >
          添加
        </el-button>
        <el-button
          class="filter-item"
          style="margin-left: 10px;"
          type="success"
          icon="el-icon-upload"
          @click="uploadDialogVisible = true"
        >
          上传新版本
        </el-button>
      </div>

      <el-table
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%;"
      >
        <el-table-column label="ID" prop="id" sortable="custom" align="center" width="80">
          <template #default="{ row }">
            <span>{{ row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="版本号" width="120px" align="center">
          <template #default="{ row }">
            <span>{{ row.version }}</span>
          </template>
        </el-table-column>
        <el-table-column label="更新日志" min-width="150px">
          <template #default="{ row }">
            <span>{{ row.updateLog }}</span>
          </template>
        </el-table-column>
        <el-table-column label="标题" width="150px" align="center">
          <template #default="{ row }">
            <span>{{ row.title }}</span>
          </template>
        </el-table-column>
        <el-table-column label="更新类型" width="100px" align="center">
          <template #default="{ row }">
            <span>{{ row.updateType === 1 ? '强制更新' : '非强制更新' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="下载地址" width="200px" align="center">
          <template #default="{ row }">
            <a :href="row.downloadUrl" target="_blank" class="link-type">{{ row.downloadUrl }}</a>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160px" align="center">
          <template #default="{ row }">
            <span>{{ row.createTime }}</span>
          </template>
        </el-table-column>
        <el-table-column label="是否当前版本" width="120px" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isCurrent ? 'success' : 'info'">
              {{ row.isCurrent ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="230" class-name="small-padding fixed-width">
          <template #default="{ row, $index }">
            <el-button type="primary" size="small" @click="handleUpdate(row)">
              编辑
            </el-button>
            <el-button v-if="!row.isCurrent" size="small" type="success" @click="handlePublish(row)">
              发布
            </el-button>
            <el-button v-if="!row.isCurrent" size="small" type="danger" @click="handleDelete(row, $index)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="listQuery.page"
        v-model:limit="listQuery.limit"
        @pagination="getList"
      />
    </el-card>

    <el-dialog :title="textMap[dialogStatus]" v-model="dialogFormVisible">
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 400px; margin-left:50px;"
      >
        <el-form-item label="版本号" prop="version">
          <el-input v-model="temp.version" />
        </el-form-item>
        <el-form-item label="更新日志" prop="updateLog">
          <el-input v-model="temp.updateLog" :rows="3" type="textarea" />
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="temp.title" />
        </el-form-item>
        <el-form-item label="更新类型" prop="updateType">
          <el-radio-group v-model="temp.updateType">
            <el-radio :label="1">强制更新</el-radio>
            <el-radio :label="0">非强制更新</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="下载地址" prop="downloadUrl">
          <el-input v-model="temp.downloadUrl" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">
            取消
          </el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="上传新版本" v-model="uploadDialogVisible">
      <file-upload :file-type="['apk', 'ipa']" :file-size="50" @uploadSuccess="handleUploadSuccess" />
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="uploadDialogVisible = false">
            取消
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="VersionManager">
import { ref, reactive, onMounted, computed } from 'vue';
import Pagination from '@/components/Pagination/index.vue';
import FileUpload from '@/components/FileUpload/index.vue';
import { ElMessage, ElMessageBox } from 'element-plus';

// Dummy data for demonstration
const mockList = [
  {
    id: 1,
    version: '1.0.0',
    updateLog: 'Initial release',
    title: 'First Version',
    updateType: 0,
    downloadUrl: 'http://example.com/app-1.0.0.apk',
    createTime: '2023-01-01 10:00:00',
    isCurrent: true,
  },
  {
    id: 2,
    version: '1.0.1',
    updateLog: 'Bug fixes and performance improvements',
    title: 'Minor Update',
    updateType: 0,
    downloadUrl: 'http://example.com/app-1.0.1.apk',
    createTime: '2023-01-15 11:30:00',
    isCurrent: false,
  },
  {
    id: 3,
    version: '1.1.0',
    updateLog: 'New features added: dark mode, user profiles',
    title: 'Major Update',
    updateType: 1,
    downloadUrl: 'http://example.com/app-1.1.0.apk',
    createTime: '2023-02-01 14:00:00',
    isCurrent: false,
  },
];

const list = ref([]);
const total = ref(0);
const listLoading = ref(true);
const listQuery = reactive({
  page: 1,
  limit: 20,
});
const searchQuery = ref('');

const dialogFormVisible = ref(false);
const uploadDialogVisible = ref(false);
const dialogStatus = ref('');
const textMap = reactive({
  update: '编辑',
  create: '添加',
});

const temp = reactive({
  id: undefined,
  version: '',
  updateLog: '',
  title: '',
  updateType: 0,
  downloadUrl: '',
  createTime: '',
  isCurrent: false,
});

const rules = reactive({
  version: [{ required: true, message: '版本号是必填项', trigger: 'blur' }],
  updateLog: [{ required: true, message: '更新日志是必填项', trigger: 'blur' }],
  title: [{ required: true, message: '标题是必填项', trigger: 'blur' }],
  downloadUrl: [{ required: true, message: '下载地址是必填项', trigger: 'blur' }],
});

const dataForm = ref(null);

const getList = () => {
  listLoading.value = true;
  // Simulate API call
  setTimeout(() => {
    const filteredList = mockList.filter(item => {
      const query = searchQuery.value.toLowerCase();
      return (
        item.version.toLowerCase().includes(query) ||
        item.updateLog.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query)
      );
    });
    total.value = filteredList.length;
    const start = (listQuery.page - 1) * listQuery.limit;
    const end = start + listQuery.limit;
    list.value = filteredList.slice(start, end);
    listLoading.value = false;
  }, 500);
};

const handleFilter = () => {
  listQuery.page = 1;
  getList();
};

const resetTemp = () => {
  Object.assign(temp, {
    id: undefined,
    version: '',
    updateLog: '',
    title: '',
    updateType: 0,
    downloadUrl: '',
    createTime: '',
    isCurrent: false,
  });
};

const handleCreate = () => {
  resetTemp();
  dialogStatus.value = 'create';
  dialogFormVisible.value = true;
  // nextTick(() => {
  //   dataForm.value.clearValidate();
  // });
};

const createData = () => {
  dataForm.value.validate(valid => {
    if (valid) {
      temp.id = mockList.length > 0 ? Math.max(...mockList.map(v => v.id)) + 1 : 1;
      temp.createTime = new Date().toLocaleString();
      mockList.unshift({ ...temp });
      list.value = [...mockList]; // Update reactive list
      total.value = mockList.length;
      dialogFormVisible.value = false;
      ElMessage({
        message: '创建成功',
        type: 'success',
        duration: 2000,
      });
      getList();
    }
  });
};

const handleUpdate = row => {
  Object.assign(temp, row);
  dialogStatus.value = 'update';
  dialogFormVisible.value = true;
  // nextTick(() => {
  //   dataForm.value.clearValidate();
  // });
};

const updateData = () => {
  dataForm.value.validate(valid => {
    if (valid) {
      const index = mockList.findIndex(v => v.id === temp.id);
      if (index > -1) {
        mockList.splice(index, 1, { ...temp });
        list.value = [...mockList]; // Update reactive list
        dialogFormVisible.value = false;
        ElMessage({
          message: '更新成功',
          type: 'success',
          duration: 2000,
        });
        getList();
      }
    }
  });
};

const handleDelete = (row, index) => {
  ElMessageBox.confirm('确定要删除此版本吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const idx = mockList.findIndex(v => v.id === row.id);
      if (idx > -1) {
        mockList.splice(idx, 1);
        list.value = [...mockList]; // Update reactive list
        total.value = mockList.length;
        ElMessage({
          message: '删除成功',
          type: 'success',
          duration: 2000,
        });
        getList();
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消删除',
      });
    });
};

const handlePublish = row => {
  ElMessageBox.confirm(`确定要发布版本 ${row.version} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(() => {
      mockList.forEach(item => {
        item.isCurrent = false;
      });
      const index = mockList.findIndex(v => v.id === row.id);
      if (index > -1) {
        mockList[index].isCurrent = true;
        list.value = [...mockList]; // Update reactive list
        ElMessage({
          message: `${row.version} 已发布为当前版本`,
          type: 'success',
          duration: 2000,
        });
        getList();
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消发布',
      });
    });
};

const handleUploadSuccess = response => {
  // Assuming response contains downloadUrl and version info
  const newVersion = {
    id: mockList.length > 0 ? Math.max(...mockList.map(v => v.id)) + 1 : 1,
    version: response.version || '未知版本', // Replace with actual version from upload response
    updateLog: '通过文件上传',
    title: response.title || '新版本上传',
    updateType: 0, // Default to non-forced
    downloadUrl: response.downloadUrl, // Replace with actual download URL from upload response
    createTime: new Date().toLocaleString(),
    isCurrent: false,
  };
  mockList.unshift(newVersion);
  list.value = [...mockList]; // Update reactive list
  total.value = mockList.length;
  uploadDialogVisible.value = false;
  ElMessage({
    message: '文件上传成功，新版本已添加',
    type: 'success',
    duration: 2000,
  });
  getList();
};

onMounted(() => {
  getList();
});
</script>

<style lang="scss" scoped>
.filter-container {
  padding-bottom: 10px;

  .filter-item {
    display: inline-block;
    vertical-align: middle;
    margin-bottom: 10px;
  }
}
</style>