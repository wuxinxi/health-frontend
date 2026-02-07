<template>
  <div id="tags-view-container" class="tags-view-container">
    <scroll-pane ref="scrollPaneRef" class="tags-view-wrapper" @scroll="handleScroll" @refresh="handleRefresh">
      <router-link
        v-for="tag in visitedViews"
        :key="tag.path"
        :data-path="tag.path"
        :class="isActive(tag) ? 'active' : ''"
        :to="{ path: tag.path, query: tag.query, fullPath: tag.fullPath }"
        class="tags-view-item"
        :style="activeStyle(tag)"
        @click.middle="!isAffix(tag) ? closeSelectedTag(tag) : ''"
        @contextmenu.prevent="openMenu(tag, $event)"
      >
        <span class="tag-title">{{ getString(tag.title) }}</span>
        <span v-if="!isAffix(tag)" class="close-wrapper" @click.prevent.stop="closeSelectedTag(tag)">
          <close class="el-icon-close" />
        </span>
      </router-link>
    </scroll-pane>
    <ul v-show="visible" :style="{ left: left + 'px', top: top + 'px' }" class="contextmenu">
      <li @click="refreshSelectedTag(selectedTag)">
        <refresh-right style="width: 1em; height: 1em;" /> {{ getString('common.refreshPage') }}
      </li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">
        <close style="width: 1em; height: 1em;" />  {{ getString('common.closeCurrent') }}
      </li>
      <li @click="closeOthersTags">
        <circle-close style="width: 1em; height: 1em;" />  {{ getString('common.closeOthers') }}
      </li>
      <li v-if="!isFirstView()" @click="closeLeftTags">
        <back style="width: 1em; height: 1em;" />  {{ getString('common.closeLeft') }}
      </li>
      <li v-if="!isLastView()" @click="closeRightTags">
        <right style="width: 1em; height: 1em;" />  {{ getString('common.closeRight') }}
      </li>
      <li @click="closeAllTags(selectedTag)">
        <circle-close style="width: 1em; height: 1em;" />  {{ getString('common.closeAll') }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import Sortable from 'sortablejs'
import usePermissionStore from '@/store/modules/permission'
import useSettingsStore from '@/store/modules/settings'
import useTagsViewStore from '@/store/modules/tagsView'
import { getNormalPath } from '@/utils/ruoyi'
import ScrollPane from './ScrollPane'

import { getString } from '@/language'

const visible = ref(false);
const top = ref(0);
const left = ref(0);
const selectedTag = ref({});
const affixTags = ref([]);
const scrollPaneRef = ref(null);
let sortableInstance = null;
let isDragging = false;

const { proxy } = getCurrentInstance();
const route = useRoute();
const router = useRouter();

const tagsViewStore = useTagsViewStore();
const visitedViews = computed(() => tagsViewStore.visitedViews);
const routes = computed(() => usePermissionStore().routes);
const theme = computed(() => useSettingsStore().theme);

watch(route, () => {
  addTags()
  moveToCurrentTag()
})

watch(visible, (value) => {
  if (value) {
    document.body.addEventListener('click', closeMenu)
  } else {
    document.body.removeEventListener('click', closeMenu)
  }
})

// 监听 visitedViews 变化，重新初始化 Sortable
watch(visitedViews, () => {
  if (!isDragging) {
    nextTick(() => {
      if (sortableInstance) {
        sortableInstance.destroy()
        sortableInstance = null
      }
      initSortable()
    })
  }
}, { deep: true })

onMounted(() => {
  initTags()
  addTags()
  nextTick(() => {
    initSortable()
  })
})

onBeforeUnmount(() => {
  if (sortableInstance) {
    sortableInstance.destroy()
  }
})

// 初始化拖拽排序
function initSortable() {
  const scrollPane = scrollPaneRef.value?.$el
  const el = scrollPane?.querySelector('.el-scrollbar__view')
  if (!el) return
  
  sortableInstance = Sortable.create(el, {
    animation: 150,
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    dragClass: 'sortable-drag',
    draggable: '.tags-view-item',
    filter: (evt, el) => {
      const path = el.getAttribute('data-path')
      const tag = visitedViews.value.find(v => v.path === path)
      return tag?.meta?.affix
    },
    onStart: () => {
      isDragging = true
    },
    onMove: (evt) => {
      const relatedPath = evt.related?.getAttribute('data-path')
      const relatedTag = visitedViews.value.find(v => v.path === relatedPath)
      if (relatedTag?.meta?.affix) {
        const relatedIndex = visitedViews.value.findIndex(v => v.path === relatedPath)
        const draggedPath = evt.dragged?.getAttribute('data-path')
        const draggedIndex = visitedViews.value.findIndex(v => v.path === draggedPath)
        if (draggedIndex > relatedIndex) {
          return false
        }
      }
      return true
    },
    onEnd: (evt) => {
      const { oldIndex, newIndex, item } = evt
      const affixCount = visitedViews.value.filter(v => v.meta?.affix).length
      
      const restoreDOM = () => {
        const parent = item.parentNode
        const children = parent.children
        if (oldIndex < newIndex) {
          parent.insertBefore(item, children[oldIndex])
        } else if (oldIndex > newIndex) {
          parent.insertBefore(item, children[oldIndex + 1])
        }
      }
      
      if (oldIndex === newIndex || newIndex < affixCount) {
        restoreDOM()
        isDragging = false
        return
      }
      
      restoreDOM()
      
      const list = [...visitedViews.value]
      const movedItem = list.splice(oldIndex, 1)[0]
      list.splice(newIndex, 0, movedItem)
      
      isDragging = false
      tagsViewStore.updateVisitedViewOrder(list)
    }
  })
}

function isActive(r) {
  return r.path === route.path
}

function activeStyle(tag) {
  if (!isActive(tag)) return {};
  return {
    "background-color": theme.value,
    "border-color": theme.value
  };
}

function isAffix(tag) {
  return tag.meta && tag.meta.affix
}

function isFirstView() {
  try {
    return selectedTag.value.fullPath === '/index' || selectedTag.value.fullPath === visitedViews.value[1].fullPath
  } catch (err) {
    return false
  }
}

function isLastView() {
  try {
    return selectedTag.value.fullPath === visitedViews.value[visitedViews.value.length - 1].fullPath
  } catch (err) {
    return false
  }
}

function filterAffixTags(routes, basePath = '') {
  let tags = []
  routes.forEach(route => {
    if (route.meta && route.meta.affix) {
      const tagPath = getNormalPath(basePath + '/' + route.path)
      tags.push({
        fullPath: tagPath,
        path: tagPath,
        name: route.name,
        meta: { ...route.meta }
      })
    }
    if (route.children) {
      const tempTags = filterAffixTags(route.children, route.path)
      if (tempTags.length >= 1) {
        tags = [...tags, ...tempTags]
      }
    }
  })
  return tags
}

function initTags() {
  const res = filterAffixTags(routes.value);
  affixTags.value = res;
  for (const tag of res) {
    // Must have tag name
    if (tag.name) {
       useTagsViewStore().addVisitedView(tag)
    }
  }
}

function addTags() {
  const { name } = route
  if (name) {
    useTagsViewStore().addView(route)
  }
}

function moveToCurrentTag() {
  nextTick(() => {
    for (const r of visitedViews.value) {
      if (r.path === route.path) {
        scrollPaneRef.value.moveToTarget(r);
        // when query is different then update
        if (r.fullPath !== route.fullPath) {
          useTagsViewStore().updateVisitedView(route)
        }
      }
    }
  })
}

function refreshSelectedTag(view) {
  proxy.$tab.refreshPage(view);
  if (route.meta.link) {
    useTagsViewStore().delIframeView(route);
  }
}

function closeSelectedTag(view) {
  proxy.$tab.closePage(view).then(({ visitedViews }) => {
    if (isActive(view)) {
      toLastView(visitedViews, view)
    }
  })
}

function closeRightTags() {
  proxy.$tab.closeRightPage(selectedTag.value).then(visitedViews => {
    if (!visitedViews.find(i => i.fullPath === route.fullPath)) {
      toLastView(visitedViews)
    }
  })
}

function closeLeftTags() {
  proxy.$tab.closeLeftPage(selectedTag.value).then(visitedViews => {
    if (!visitedViews.find(i => i.fullPath === route.fullPath)) {
      toLastView(visitedViews)
    }
  })
}

function closeOthersTags() {
  router.push(selectedTag.value).catch(() => { });
  proxy.$tab.closeOtherPage(selectedTag.value).then(() => {
    moveToCurrentTag()
  })
}

function closeAllTags(view) {
  proxy.$tab.closeAllPage().then(({ visitedViews }) => {
    if (affixTags.value.some(tag => tag.path === route.path)) {
      return
    }
    toLastView(visitedViews, view)
  })
}

function toLastView(visitedViews, view) {
  const latestView = visitedViews.slice(-1)[0]
  if (latestView) {
    router.push(latestView.fullPath)
  } else {
    // now the default is to redirect to the home page if there is no tags-view,
    // you can adjust it according to your needs.
    if (view.name === 'Dashboard') {
      // to reload home page
      router.replace({ path: '/redirect' + view.fullPath })
    } else {
      router.push('/')
    }
  }
}

function openMenu(tag, e) {
  const menuMinWidth = 105
  const offsetLeft = proxy.$el.getBoundingClientRect().left // container margin left
  const offsetWidth = proxy.$el.offsetWidth // container width
  const maxLeft = offsetWidth - menuMinWidth // left boundary
  const l = e.clientX - offsetLeft + 15 // 15: margin right

  if (l > maxLeft) {
    left.value = maxLeft
  } else {
    left.value = l
  }

  top.value = e.clientY
  visible.value = true
  selectedTag.value = tag
}

function closeMenu() {
  visible.value = false
}

function handleScroll() {
  closeMenu()
}

function handleRefresh() {
  const currentTag = visitedViews.value.find(tag => isActive(tag))
  if (currentTag) {
    refreshSelectedTag(currentTag)
  }
}
</script>

<style lang="scss" scoped>
.tags-view-container {
  height: 34px;
  width: 100%;
  background: var(--tags-bg, #fff);
  border-bottom: 1px solid var(--tags-item-border, #d8dce5);
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, .12), 0 0 3px 0 rgba(0, 0, 0, .04);

  .tags-view-wrapper {
    .tags-view-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      position: relative;
      cursor: pointer;
      height: 26px;
      padding: 0 12px;
      font-size: 12px;
      margin-left: 5px;
      margin-top: 4px;
      border: 1px solid var(--tags-item-border, #d8dce5);
      color: var(--tags-item-text, #495060);
      background: var(--tags-item-bg, #fff);
      border-radius: 15px; /* Added 15px border-radius as requested */
      text-decoration: none;

      &:first-of-type {
        margin-left: 15px;
      }

      &:last-of-type {
        margin-right: 15px;
      }

      &.active {
        background-color: #42b983;
        color: #fff;
        border-color: #42b983;

        &::before {
          content: '';
          background: #fff;
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 5px;
        }
      }

      .close-wrapper {
        margin-left: 5px;
        display: inline-flex;
        align-items: center;
        justify-content: center;

        .el-icon-close {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          text-align: center;
          transition: all 0.3s cubic-bezier(.645, .045, .355, 1);
          transform-origin: 100% 50%;

          &:hover {
            background-color: var(--tags-close-hover, #b4bccc);
            color: #fff;
          }
        }
      }
    }
  }

  .contextmenu {
    margin: 0;
    background: var(--el-bg-color-overlay, #fff);
    z-index: 3000;
    position: absolute;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: var(--tags-item-text, #333);
    box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, .3);
    border: 1px solid var(--el-border-color-light, #e4e7ed);

    li {
      margin: 0;
      padding: 7px 16px;
      cursor: pointer;

      &:hover {
        background: var(--tags-item-hover, #eee);
      }
    }
  }

  // 拖拽排序样式
  .sortable-ghost {
    opacity: 0.4;
    background: var(--el-color-primary-light-9, #ecf5ff) !important;
    
    // 选中标签的占位符保持主题色
    &.active {
      background: var(--el-color-primary-light-5, #a0cfff) !important;
    }
  }

  .sortable-chosen {
    background: var(--el-color-primary-light-8, #d9ecff) !important;
    
    // 选中标签被选中拖拽时，保持主题色但加边框区分
    &.active {
      background: var(--el-color-primary, #409eff) !important;
      color: #fff !important;
      box-shadow: 0 0 0 2px var(--el-color-primary-light-3, #79bbff);
    }
  }

  .sortable-drag {
    opacity: 1;
    background: var(--el-bg-color, #fff) !important;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    
    // 选中标签在拖拽时保持主题色背景和白色文字
    &.active {
      background: var(--el-color-primary, #409eff) !important;
      color: #fff !important;
      box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.2);
    }
  }
}
</style>

<style lang="scss">
/* Global overrides removed/simplified */
</style>