# SplitPaneLayout 组件

一个集成了部门树和分割面板的通用布局组件，适用于需要左侧部门导航、右侧内容展示的页面。

## 功能特性

- ✅ 响应式布局（移动端自动切换为垂直布局）
- ✅ 可拖拽调整面板大小
- ✅ 内置部门树功能
- ✅ 部门搜索过滤
- ✅ 自定义面板大小限制
- ✅ 事件回调支持

## 基本用法

```vue
<template>
  <div class="app-container">
    <SplitPaneLayout 
      :left-size="20" 
      :right-size="80"
      @dept-change="handleDeptChange"
      ref="splitPaneRef"
    >
      <!-- 左侧部门面板（自动处理） -->
      <template #left>
        <!-- 部门面板内容已由组件内部处理 -->
      </template>
      
      <!-- 右侧内容面板 -->
      <template #right="{ selectedDept }">
        <div>
          <h3>当前选中部门：{{ selectedDept?.label }}</h3>
          <!-- 你的内容 -->
        </div>
      </template>
    </SplitPaneLayout>
  </div>
</template>

<script setup>
import { SplitPaneLayout } from "@/components/SplitPaneLayout";

const splitPaneRef = ref(null);

// 部门变更处理
function handleDeptChange(dept) {
  console.log('部门变更:', dept);
  // 处理部门变更逻辑
}

// 获取部门名称
function getDeptName(deptId) {
  return splitPaneRef.value?.getDeptNameById(deptId);
}
</script>
```

## Props 属性

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| leftSize | Number | 20 | 左侧面板大小（百分比） |
| rightSize | Number | 80 | 右侧面板大小（百分比） |
| leftMinSize | Number | 10 | 左侧面板最小大小 |
| leftMaxSize | Number | 50 | 左侧面板最大大小 |
| rightMinSize | Number | 30 | 右侧面板最小大小 |
| rightMaxSize | Number | 90 | 右侧面板最大大小 |
| gutter | Number | 20 | 行间距 |
| responsive | Boolean | true | 是否响应式（移动端自动切换为垂直布局） |
| deptSearchPlaceholder | String | '请输入部门名称' | 部门搜索占位符 |
| showDeptSearch | Boolean | true | 是否显示部门搜索框 |
| defaultExpandDept | Boolean | true | 是否默认展开部门树 |

## Events 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| dept-change | dept | 部门变更时触发 |
| dept-click | dept | 点击部门节点时触发 |

## Methods 方法

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| getDeptNameById | deptId | String | 根据部门ID获取部门名称 |
| findNodeById | tree, targetId | Object/null | 在树形结构中查找特定ID的节点 |
| setSelectedDept | dept | - | 设置选中的部门 |

## 暴露的属性

| 属性名 | 类型 | 说明 |
|--------|------|------|
| deptOptions | Array | 部门树数据 |
| selectedDept | Object | 当前选中的部门 |

## 使用示例

### 1. 设备管理页面

```vue
<template>
  <SplitPaneLayout 
    :left-size="11" 
    :right-size="89"
    @dept-change="handleDeptChange"
  >
    <template #right="{ selectedDept }">
      <!-- 设备列表 -->
      <el-table :data="deviceList">
        <!-- 表格内容 -->
      </el-table>
    </template>
  </SplitPaneLayout>
</template>
```

### 2. 用户管理页面

```vue
<template>
  <SplitPaneLayout 
    :left-size="15" 
    :right-size="85"
    @dept-change="handleDeptChange"
  >
    <template #right="{ selectedDept }">
      <!-- 用户列表 -->
      <el-table :data="userList">
        <!-- 表格内容 -->
      </el-table>
    </template>
  </SplitPaneLayout>
</template>
```

### 3. 自定义部门搜索

```vue
<template>
  <SplitPaneLayout 
    :left-size="20" 
    :right-size="80"
    dept-search-placeholder="搜索部门..."
    :show-dept-search="true"
    @dept-change="handleDeptChange"
  >
    <template #right="{ selectedDept }">
      <!-- 内容 -->
    </template>
  </SplitPaneLayout>
</template>
```

## 注意事项

1. 组件会自动处理部门数据的加载和缓存
2. 移动端会自动切换为垂直布局，左侧面板占满宽度
3. 部门树支持搜索过滤功能
4. 可以通过 `ref` 访问组件实例的方法和属性
5. 右侧内容通过作用域插槽获取当前选中的部门信息 