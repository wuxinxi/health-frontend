<template>
  <section class="update-scope" aria-label="发布范围">
    <h3>发布范围</h3>
    <el-radio-group :model-value="scope" aria-label="发布范围" @change="emit('update:scope', $event)">
      <el-radio value="ALL">全部机构</el-radio>
      <el-radio value="SELECTED">指定机构</el-radio>
    </el-radio-group>

    <div v-if="scope === 'SELECTED'" class="scope-panes">
      <section class="scope-panel" aria-label="机构列表">
        <header class="scope-panel-header">
          <h4>机构列表</h4>
        </header>
        <div class="scope-tree" v-loading="loading">
          <el-input v-model="keyword" clearable :prefix-icon="Search"
            placeholder="搜索机构名称" aria-label="搜索机构名称" />
          <div class="scope-scroll">
            <el-button v-if="loadFailed" type="primary" link @click="loadDepartments">重试加载机构</el-button>
            <el-tree v-else ref="tree" :data="departments" node-key="id" show-checkbox
              check-strictly :expand-on-click-node="false" :filter-node-method="matchesKeyword"
              :empty-text="keyword.trim() ? '没有匹配的机构' : '暂无可选机构'"
              @check="handleCheck">
              <template #default="{ data }">
                <span class="scope-name" :title="data.label">{{ data.label }}</span>
              </template>
            </el-tree>
          </div>
        </div>
      </section>

      <section class="scope-panel scope-panel-selected" aria-label="已选机构">
        <header class="scope-panel-header">
          <h4>已选机构</h4>
          <span class="scope-count" aria-live="polite">{{ selectedDepartments.length }} 个</span>
        </header>
        <div class="scope-scroll">
          <ul v-if="selectedDepartments.length" class="scope-selection">
            <li v-for="department in selectedDepartments" :key="department.id">
              <span class="scope-name" :title="department.label">{{ department.label }}</span>
              <el-button link :icon="Close" :aria-label="`移除 ${department.label}`"
                @click="removeDepartment(department.id)" />
            </li>
          </ul>
          <div v-else class="scope-empty">暂未选择机构</div>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Close, Search } from '@element-plus/icons-vue'
import { getVersionUpdateDeptTree } from '@/api/health/version_manager'

const props = defineProps({
  scope: { type: String, required: true },
  departmentIds: { type: Array, required: true }
})
const emit = defineEmits(['update:scope', 'update:departmentIds'])

const tree = ref()
const departments = ref([])
const loaded = ref(false)
const loading = ref(false)
const loadFailed = ref(false)
const keyword = ref('')

const departmentLabels = computed(() => {
  const labels = new Map()
  function collectLabels(nodes) {
    nodes.forEach(node => {
      labels.set(node.id, node.label)
      collectLabels(node.children)
    })
  }
  collectLabels(departments.value)
  return labels
})

const selectedDepartments = computed(() => props.departmentIds.map(id => ({
  id,
  label: departmentLabels.value.get(id) ?? `机构 #${id}`
})))

watch(() => props.scope, scope => {
  if (scope === 'SELECTED' && !loaded.value) loadDepartments()
}, { immediate: true })

watch([tree, departments, () => props.departmentIds], ([instance]) => {
  instance?.setCheckedKeys(props.departmentIds)
}, { flush: 'post' })

watch([tree, departments, keyword], ([instance]) => {
  instance?.filter(keyword.value.trim().toLowerCase())
}, { flush: 'post' })

function matchesKeyword(search, department) {
  return department.label.toLowerCase().includes(search)
}

function removeDepartment(id) {
  emit('update:departmentIds', props.departmentIds.filter(selected => selected !== id))
}

function normalizeIds(nodes) {
  return nodes.map(node => ({
    ...node,
    id: String(node.id),
    children: normalizeIds(node.children ?? [])
  }))
}

async function loadDepartments() {
  if (loading.value) return
  loading.value = true
  loadFailed.value = false
  try {
    const response = await getVersionUpdateDeptTree()
    departments.value = normalizeIds(response.data)
    loaded.value = true
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

function handleCheck(node, { checkedKeys }) {
  const selected = new Set(props.departmentIds)
  const update = checkedKeys.includes(node.id) ? id => selected.add(id) : id => selected.delete(id)

  function updateBranch(branch) {
    update(branch.id)
    branch.children.forEach(updateBranch)
  }

  updateBranch(node)
  emit('update:departmentIds', [...selected])
}
</script>

<style scoped>
.update-scope {
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-light);
}

.update-scope h3 {
  margin: 0 0 4px;
  color: var(--el-text-color-primary);
  font-size: 16px;
  font-weight: 600;
}

.scope-panes {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 12px;
  margin-top: 8px;
}

.scope-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 256px;
  overflow: hidden;
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  background: var(--el-bg-color);
}

.scope-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-light);
}

.scope-panel-header h4 {
  margin: 0;
  color: var(--el-text-color-primary);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}

.scope-count,
.scope-empty {
  color: var(--el-text-color-secondary);
}

.scope-tree {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  padding: 8px;
}

.scope-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.scope-tree :deep(.el-tree-node__content) {
  min-width: 0;
  height: 32px;
  border-radius: 4px;
}

.scope-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scope-panel-selected {
  background: var(--el-fill-color-extra-light);
}

.scope-selection {
  margin: 0;
  padding: 3px 8px;
  list-style: none;
}

.scope-selection li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px;
  min-height: 34px;
}

.scope-selection .el-button {
  flex: none;
  width: 24px;
  height: 24px;
  color: var(--el-text-color-secondary);
}

.scope-selection .el-button:hover {
  color: var(--el-color-primary);
}

.scope-empty {
  padding: 26px 12px;
  text-align: center;
}

@media (max-width: 640px) {
  .scope-panes {
    grid-template-columns: minmax(0, 1fr);
  }

  .scope-panel-selected {
    height: auto;
    max-height: 200px;
  }
}
</style>
