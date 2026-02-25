<template>
  <div class="split-pane-layout">
    <el-row :gutter="gutter">
      <splitpanes :horizontal="isMobile" class="default-theme">
        <!-- 左侧部门面板 -->
        <pane :size="currentLeftSize" :min-size="collapsed ? 0 : leftMinSize" :max-size="collapsed ? 0 : leftMaxSize">
          <div class="left-pane" v-show="!collapsed">
            <div class="dept-panel">
              <!-- 部门搜索 -->
              <div class="dept-search" v-if="showDeptSearch">
                <el-input 
                  v-model="deptSearchName" 
                  :placeholder="deptSearchPlaceholder" 
                  clearable 
                  prefix-icon="Search"
                  class="search-input"
                />
              </div>
              
              <!-- 部门树 -->
              <div class="dept-tree-container">
                <el-tree 
                  :data="deptOptions" 
                  :props="{ label: 'label', children: 'children' }"
                  :expand-on-click-node="false" 
                  :filter-node-method="filterNode" 
                  ref="deptTreeRef" 
                  node-key="id"
                  highlight-current 
                  :default-expand-all="defaultExpandDept"
                  @node-click="handleDeptClick"
                  class="dept-tree"
                />
              </div>
            </div>
          </div>
        </pane>

        <!-- 右侧内容面板 -->
        <pane :size="currentRightSize" :min-size="rightMinSize" :max-size="collapsed ? 100 : rightMaxSize">
          <div class="right-pane">
            <!-- 折叠/展开按钮 -->
            <div class="collapse-toggle" @click="toggleCollapse" :title="collapsed ? '展开部门' : '收起部门'">
              <el-icon :size="14">
                <DArrowLeft v-if="!collapsed" />
                <DArrowRight v-else />
              </el-icon>
            </div>
            <slot name="right" :selected-dept="selectedDept" />
          </div>
        </pane>
      </splitpanes>
    </el-row>
  </div>
</template>

<script setup>
import { deptTreeSelect } from "@/api/system/user"
import useAppStore from '@/store/modules/app'
import { DArrowLeft, DArrowRight } from '@element-plus/icons-vue'
import { Pane, Splitpanes } from "splitpanes"
import "splitpanes/dist/splitpanes.css"
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

// 定义组件属性
const props = defineProps({
  // 左侧面板大小（百分比）
  leftSize: {
    type: Number,
    default: 12
  },
  // 右侧面板大小（百分比）
  rightSize: {
    type: Number,
    default: 88
  },
  // 左侧面板最小大小
  leftMinSize: {
    type: Number,
    default: 0
  },
  // 左侧面板最大大小
  leftMaxSize: {
    type: Number,
    default: 18
  },
  // 右侧面板最小大小
  rightMinSize: {
    type: Number,
    default: 30
  },
  // 右侧面板最大大小
  rightMaxSize: {
    type: Number,
    default: 100
  },
  // 行间距
  gutter: {
    type: Number,
    default: 20
  },
  // 是否响应式（移动端自动切换为垂直布局）
  responsive: {
    type: Boolean,
    default: true
  },
  // 部门搜索占位符
  deptSearchPlaceholder: {
    type: String,
    default: '请输入部门名称'
  },
  // 是否显示部门搜索
  showDeptSearch: {
    type: Boolean,
    default: true
  },
  // 是否默认展开部门树
  defaultExpandDept: {
    type: Boolean,
    default: true
  }
})

// 定义事件
const emit = defineEmits(['dept-change', 'dept-click'])

// 使用应用状态
const appStore = useAppStore()

// 响应式数据
const deptOptions = ref([])
const deptSearchName = ref('')
const selectedDept = ref(null)
const deptTreeRef = ref(null)
const collapsed = ref(false)
const windowWidth = ref(window.innerWidth)

// 监听窗口大小变化
const onResize = () => {
  windowWidth.value = window.innerWidth
}
onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))

// 根据屏幕宽度自适应面板比例
const adaptiveLeftSize = computed(() => {
  const w = windowWidth.value
  if (w <= 1366) return 20
  if (w <= 1600) return 15
  return props.leftSize  // 默认 12
})

const adaptiveRightSize = computed(() => {
  return 100 - adaptiveLeftSize.value
})

// 计算属性
const isMobile = computed(() => {
  if (!props.responsive) return false
  return appStore.device === 'mobile'
})

const currentLeftSize = computed(() => {
  if (collapsed.value) return 0
  return isMobile.value ? 100 : adaptiveLeftSize.value
})

const currentRightSize = computed(() => {
  if (collapsed.value) return 100
  return isMobile.value ? 100 : adaptiveRightSize.value
})

/** 折叠/展开切换 */
const toggleCollapse = () => {
  collapsed.value = !collapsed.value
}

// 方法
/** 通过条件过滤节点 */
const filterNode = (value, data) => {
  if (!value) return true;
  return data.label.indexOf(value) !== -1;
}

/** 部门节点点击事件 */
const handleDeptClick = (data) => {
  selectedDept.value = data
  emit('dept-click', data)
  emit('dept-change', data)
}

/** 查询部门下拉树结构 */
const getDeptTree = () => {
  deptTreeSelect().then(response => {
    deptOptions.value = response.data
  })
}

/** 根据名称筛选部门树 */
watch(deptSearchName, val => {
  if (deptTreeRef.value) {
    deptTreeRef.value.filter(val)
  }
})

/** 根据ID查找部门名称 */
const getDeptNameById = (deptId) => {
  if (deptId == null) {
    return ''
  }
  const node = findNodeById(deptOptions.value, deptId)
  if (node) {
    return node.label
  }
  return ''
}

/**
 * 在树形结构中查找特定 ID 的节点
 * @param {Object|Array} tree - 树形结构数据（单个节点或节点数组）
 * @param {number} targetId - 要查找的目标 ID
 * @returns {Object|null} - 找到的节点，如果没找到则返回 null
 */
const findNodeById = (tree, targetId) => {
  if (Array.isArray(tree)) {
    for (const node of tree) {
      const result = findNodeById(node, targetId)
      if (result) return result
    }
    return null
  }

  if (typeof tree === 'object' && tree !== null) {
    if (tree.id === targetId) {
      return tree
    }
    
    if (tree.children && tree.children.length > 0) {
      for (const child of tree.children) {
        const result = findNodeById(child, targetId)
        if (result) return result
      }
    }
  }
  
  return null
}

// 暴露方法给父组件
defineExpose({
  getDeptNameById,
  findNodeById,
  deptOptions,
  selectedDept,
  setSelectedDept: (dept) => {
    selectedDept.value = dept
  }
})

// 初始化
getDeptTree()
</script>

<style lang="scss" scoped>
.split-pane-layout {
  width: 100%;
  height: 100%;
  
  .left-pane {
    height: 100%;
    overflow: hidden;
    
    .dept-panel {
      height: 100%;
      display: flex;
      flex-direction: column;
      
      .dept-search {
        padding: 0px 16px 16px;
        border-bottom: 1px solid #f0f0f0;
        
        .search-input {
          .el-input__wrapper {
            border-radius: 8px;
            border: 1px solid #e1e5e9;
            transition: all 0.3s ease;
            background: #fafbfc;
            
            &:hover {
              border-color: #c0c4cc;
              background: white;
            }
            
            &.is-focus {
              border-color: #667eea;
              box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
              background: white;
            }
          }
        }
      }
      
      .dept-tree-container {
        // flex: 1;
        overflow: auto;
        padding: 16px;
        height: 80vh;
        
        .dept-tree {
          display: inline-block;
          min-width: 100%;

          :deep(.el-tree-node) {
            .el-tree-node__content {
              border-radius: 6px;
              margin: 2px 0;
              transition: all 0.3s ease;
              
              &:hover {
                background-color: #f5f7fa;
              }
              
              &.is-current {
                background-color: #e6f7ff;
                color: #667eea;
                font-weight: 500;
              }
            }
            
            .el-tree-node__expand-icon {
              color: #667eea;
              font-size: 16px;
            }
          }
          
          &::-webkit-scrollbar {
            width: 6px;
          }
          
          &::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 3px;
          }
          
          &::-webkit-scrollbar-thumb {
            background: #c1c1c1;
            border-radius: 3px;
            
            &:hover {
              background: #a8a8a8;
            }
          }
        }
      }
    }
  }
  
  .right-pane {
    height: 100%;
    overflow: auto;
    position: relative;

    .collapse-toggle {
      position: absolute;
      top: 12px;
      left: 0;
      width: 16px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f0f2f5;
      border-radius: 0 6px 6px 0;
      cursor: pointer;
      z-index: 10;
      transition: all 0.3s ease;
      color: #909399;

      &:hover {
        background: #e0e3e8;
        color: #667eea;
      }
    }
  }
}

// 移动端样式
@media (max-width: 768px) {
  .split-pane-layout {
    .left-pane,
    .right-pane {
      margin-bottom: 16px;
    }
    
    .left-pane {
      .dept-panel {
        .dept-search {
          padding: 12px;
        }
        
        .dept-tree-container {
          padding: 12px;
        }
      }
    }
  }
}

// 自定义分割线样式
:deep(.splitpanes__splitter) {
  background-color: #f0f0f0;
  // border: 1px solid #e0e0e0;
  transition: all 0.3s ease;
  
  &:hover {
    background-color: #e0e0e0;
  }
  
  &.splitpanes__splitter--vertical {
    width: 4px;
  }
  
  &.splitpanes__splitter--horizontal {
    height: 4px;
  }
}

// 面板样式
:deep(.splitpanes__pane) {
  background: transparent;

  // 左侧部门面板允许滚动（覆盖 splitpanes 默认的 overflow: hidden）
  &:first-of-type {
    overflow: auto;
  }
}
</style> 