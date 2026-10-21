import { createRouter, createWebHistory } from 'vue-router'
/* Layout */
import { getString } from '@/language'
import Layout from '@/layout'

import h5Guard from '@/router/h5_guard'

/**
 * Note: 路由配置项
 *
 * hidden: true                     // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true                 // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                  // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                  // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                  // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect             // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'               // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * query: '{"id": 1, "name": "ry"}' // 访问路由的默认传递参数
 * roles: ['admin', 'common']       // 访问路由的角色权限
 * permissions: ['a:a:a', 'b:b:b']  // 访问路由的菜单权限
 * meta : {
    noCache: true                   // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
    title: 'title'                  // 设置该路由在侧边栏和面包屑中展示的名字
    icon: 'svg-name'                // 设置该路由的图标，对应路径src/assets/icons/svg
    breadcrumb: false               // 如果设置为false，则不会在breadcrumb面包屑中显示
    activeMenu: '/system/user'      // 当路由设置了该属性，则会高亮相对应的侧边栏。
  }
 */

// 公共路由
export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue'),
      },
    ],
  },
  {
    path: '/login',
    component: () => import('@/views/login'),
    hidden: true,
    meta: { showAIFloatingWindow: false },
  },
  // {
  //   path: '/register',
  //   component: () => import('@/views/register'),
  //   hidden: true
  // },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/error/404'),
    hidden: true,
    meta: { showAIFloatingWindow: false },
  },
  {
    path: '/401',
    component: () => import('@/views/error/401'),
    hidden: true,
    meta: { showAIFloatingWindow: false },
  },
  {
    path: '',
    component: Layout,
    redirect: '/index',
    children: [
      {
        path: '/index',
        component: () => import('@/views/index'),
        name: 'Index',
        meta: {
          title: getString('route.home'),
          icon: 'dashboard',
          affix: true,
        },
      },
    ],
  },
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index'),
        name: 'Profile',
        meta: { title: getString('route.profile'), icon: 'user' },
      },
    ],
  },
  {
    path: '/archive',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'detail/:id(\\d+)',
        component: () => import('@/views/health/archive/detail/index'),
        name: 'Detail',
        meta: { title: getString('route.archive'), icon: 'user' },
      },
      {
        path: 'info/:id(\\d+)',
        component: () => import('@/views/health/archive/info/index'),
        name: 'Info',
        meta: { title: getString('route.reviewArchive'), icon: 'user' },
      },
      {
        path: 'create',
        component: () => import('@/views/health/archive/info/create'),
        name: 'Create',
        meta: { title: getString('route.createArchive'), icon: 'user' },
      },
      {
        path: 'report/:id(\\d+)',
        component: () => import('@/views/health/report2/index'),
        name: 'HealthReport',
        meta: { title: getString('route.report'), showAIFloatingWindow: false },
        hidden: true,
      },
    ],
  },
  {
    path: '/history',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'checkups/:id(\\d+)/:userId(\\d+)',
        component: () => import('@/views/health/history/index'),
        name: 'HealthHistory',
        meta: { title: getString('route.history'), icon: 'user' },
      },
    ],
  },
  {
    path: '/medical',
    component: Layout,
    redirect: 'noredirect',
    hidden: true,
    children: [
      {
        path: 'bp/:id(\\d+)', // 血压
        component: () => import('@/views/health/details/bp/index'),
        name: 'MedicalBpDetail',
        meta: { title: getString('route.bp'), icon: 'user' },
      },
      {
        path: 'temperature/:id(\\d+)', // 体温
        component: () => import('@/views/health/details/temperature/index'),
        name: 'MedicalTemperatureDetail',
        meta: { title: getString('route.temperature'), icon: 'user' },
      },
      {
        path: 'alcohol/:id(\\d+)', // 酒精检测
        component: () => import('@/views/health/details/alcohol/index.vue'),
        name: 'MedicalAlcoholDetail',
        meta: { title: getString('route.alcohol'), icon: 'user' },
      },
      {
        path: 'preShift/:id(\\d+)', // 岗前检测
        component: () => import('@/views/health/details/preShift/index.vue'),
        name: 'MedicalPreShiftDetail',
        meta: { title: getString('route.preShift'), icon: 'user' },
      },
      {
        path: 'vision/:id(\\d+)', // 视力
        component: () => import('@/views/health/details/vision/index'),
        name: 'MedicalVisionDetail',
        meta: { title: getString('route.vision'), icon: 'user' },
      },
      {
        path: 'bf/:id(\\d+)', // 血脂
        component: () => import('@/views/health/details/bf/index'),
        name: 'MedicalBfDetail',
        meta: { title: getString('route.bf'), icon: 'user' },
      },
      {
        path: 'whr/:id(\\d+)', // 腰臀比
        component: () => import('@/views/health/details/whr/index'),
        name: 'MedicalWhrDetail',
        meta: { title: getString('route.whr'), icon: 'user' },
      },
      {
        path: 'urine/:id(\\d+)', // 尿常规
        component: () => import('@/views/health/details/urine/index'),
        name: 'MedicalUrineDetail',
        meta: { title: getString('route.urine'), icon: 'user' },
      },
      {
        path: 'spo2/:id(\\d+)', // 血氧
        component: () => import('@/views/health/details/spo2/index'),
        name: 'MedicalSpoDetail',
        meta: { title: getString('route.spo'), icon: 'user' },
      },
      {
        path: 'scl90/:id(\\d+)',
        component: () => import('@/views/health/details/scl90/index'),
        name: 'MedicalScal90Detail',
        meta: { title: getString('route.scl90'), icon: 'user' },
      },
      {
        path: 'bs/:id(\\d+)', // 血糖
        component: () => import('@/views/health/details/bs/index'),
        name: 'MedicalBsDetail',
        meta: { title: getString('route.bs'), icon: 'user' },
      },
      {
        path: 'rtcf/:id(\\d+)', // 人体成分
        component: () => import('@/views/health/details/rtcf/index'),
        name: 'MedicalRtcfDetail',
        meta: { title: getString('route.rtcf'), icon: 'user' },
      },
      {
        path: 'ua/:id(\\d+)', // 尿酸
        component: () => import('@/views/health/details/ua/index'),
        name: 'MedicalUaDetail',
        meta: { title: getString('route.ua'), icon: 'user' },
      },
      {
        path: 'hemoglobin/:id(\\d+)', // 血红蛋白
        component: () => import('@/views/health/details/hemoglobin/index'),
        name: 'MedicalHemoglobinDetail',
        meta: { title: getString('route.hemoglobin'), icon: 'user' },
      },
      {
        path: 'ecg/:id(\\d+)', // 心电图
        component: () => import('@/views/health/details/ecg/index'),
        name: 'MedicalEcgDetail',
        meta: { title: getString('route.ecg'), icon: 'user' },
      },
      {
        path: 'cho/:id(\\d+)', // 胆固醇
        component: () => import('@/views/health/details/cho/index'),
        name: 'MedicalChoDetail',
        meta: { title: getString('route.cho'), icon: 'user' },
      },
      {
        path: 'tcm/:id(\\d+)', // 中医体质辨识
        component: () => import('@/views/health/details/tcm/index'),
        name: 'MedicalTcmDetail',
        meta: { title: getString('route.zytzbs'), icon: 'user' },
      },
      {
        path: 'diagnosis/:id(\\d+)', // AI望颜观舌
        component: () => import('@/views/health/details/diagnosis/index'),
        name: 'MediaDiagnosisDetail',
        meta: { title: getString('route.diagnosis'), icon: 'user' },
      },
      {
        path: 'ad8/:id(\\d+)', // AD8初筛
        component: () => import('@/views/health/details/screening/ad8/index'),
        name: 'MedicalAd8Detail',
        meta: { title: getString('route.ad8'), icon: 'user' },
      },
      {
        path: 'mmse/:id(\\d+)', // MMSE复筛
        component: () => import('@/views/health/details/screening/mmse/index'),
        name: 'MedicalMmseDetail',
        meta: { title: getString('route.mmse'), icon: 'user' },
      },
      {
        path: 'lung/:id(\\d+)', // 肺功能
        component: () => import('@/views/health/details/lung/index'),
        name: 'MedicalLungDetail',
        meta: { title: getString('route.lung'), icon: 'user' },
      },
      {
        path: 'stressFatigue/:id(\\d+)', // 心理健康
        component: () => import('@/views/health/details/stressFatigue/index'),
        name: 'MedicalStressFatigueDetail',
        meta: { title: getString('route.stressFatigue'), icon: 'user' },
      },
    ],
  },
  {
    path: '/statistics/dashboard',
    component: () => import('@/views/health/datascreen/index'),
    meta: { showAIFloatingWindow: false },
    hidden: true,
  },
  {
    path: '/statistics/dashboard2',
    component: () => import('@/views/health/dashboard/index'),
    meta: { showAIFloatingWindow: false },
    hidden: true,
  },
]

const h5Routes = [
  {
    path: '/h5',
    hidden: true,
    meta: { showAIFloatingWindow: false },
    beforeEnter: h5Guard,
    children: [
      {
        path: 'auth',
        component: () => import('@/views/health/h5/identity_auth'),
        hidden: true,
      },
      {
        path: 'auth/:id(\\d+)',
        component: () => import('@/views/health/h5/identity_auth'),
        hidden: true,
      },
      {
        path: 'me',
        component: () => import('@/views/health/h5/index'),
        hidden: true,
      },
      {
        path: 'me/bp',
        component: () => import('@/views/health/h5/detail/bp_detail'),
        hidden: true,
      },
      {
        path: 'me/bs',
        component: () => import('@/views/health/h5/detail/bs_detail'),
        hidden: true,
      },
      {
        path: 'me/bo',
        component: () => import('@/views/health/h5/detail/bo_detail'),
        hidden: true,
      },
      {
        path: 'me/temperature',
        component: () => import('@/views/health/h5/detail/temperature_detail'),
        hidden: true,
      },
      {
        path: 'me/alcohol',
        component: () => import('@/views/health/h5/detail/alcohol_detail.vue'),
        hidden: true,
      },
      {
        path: 'me/preShift',
        component: () => import('@/views/health/h5/detail/pre_shift_detail.vue'),
        hidden: true,
      },
      {
        path: 'me/ua',
        component: () => import('@/views/health/h5/detail/ua_detail'),
        hidden: true,
      },
      {
        path: 'me/bf',
        component: () => import('@/views/health/h5/detail/bf_detail'),
        hidden: true,
      },
      {
        path: 'me/rtcf',
        component: () => import('@/views/health/h5/detail/rtcf_detail'),
        hidden: true,
      },
      {
        path: 'me/ecg',
        component: () => import('@/views/health/h5/detail/ecg_detail'),
        hidden: true,
      },
      {
        path: 'me/hemoglobin',
        component: () => import('@/views/health/h5/detail/hemoglobin_detail'),
        hidden: true,
      },
      {
        path: 'me/urine',
        component: () => import('@/views/health/h5/detail/urine_detail'),
        hidden: true,
      },
      {
        path: 'me/whr',
        component: () => import('@/views/health/h5/detail/whr_detail'),
        hidden: true,
      },
      {
        path: 'me/vision',
        component: () => import('@/views/health/h5/detail/vision_detail'),
        hidden: true,
      },
      {
        path: 'me/cho',
        component: () => import('@/views/health/h5/detail/cho_detail'),
        hidden: true,
      },
      {
        path: 'me/scl90',
        component: () => import('@/views/health/h5/detail/scl90_detail'),
        hidden: true,
      },
      {
        path: 'me/tcm',
        component: () => import('@/views/health/h5/detail/tcm_detail'),
        hidden: true,
      },
      {
        path: 'me/diagnosis',
        component: () =>
          import('@/views/health/h5/detail/media_diagnosis_detail'),
        hidden: true,
      },
      {
        path: 'me/ad8_screening',
        component: () =>
          import('@/views/health/h5/detail/ad8_detail'),
        hidden: true,
      },
      {
        path: 'me/mmse_screening',
        component: () =>
          import('@/views/health/h5/detail/mmse_detail'),
        hidden: true,
      },
      {
        path: 'me/lung',
        component: () =>
          import('@/views/health/h5/detail/lung_detail'),
        hidden: true,
      },
      {
        path: 'me/stress-fatigue',
        component: () =>
          import('@/views/health/h5/detail/stress_fatigue_detail'),
        hidden: true,
      },
      {
        path: 'me/report',
        component: () =>
          import('@/views/health/h5/detail/ai_report'),
        hidden: true,
      },
    ],
  },
]

// 动态路由，基于用户权限动态去加载
export const dynamicRoutes = [
  {
    path: '/system/user-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:user:edit'],
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole'),
        name: 'AuthRole',
        meta: { title: '分配角色', activeMenu: '/system/user' },
      },
    ],
  },
  {
    path: '/system/role-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser'),
        name: 'AuthUser',
        meta: { title: '分配用户', activeMenu: '/system/role' },
      },
    ],
  },
  {
    path: '/system/dict-data',
    component: Layout,
    hidden: true,
    permissions: ['system:dict:list'],
    children: [
      {
        path: 'index/:dictId(\\d+)',
        component: () => import('@/views/system/dict/data'),
        name: 'Data',
        meta: { title: '字典数据', activeMenu: '/system/dict' },
      },
    ],
  },
  {
    path: '/monitor/job-log',
    component: Layout,
    hidden: true,
    permissions: ['monitor:job:list'],
    children: [
      {
        path: 'index/:jobId(\\d+)',
        component: () => import('@/views/monitor/job/log'),
        name: 'JobLog',
        meta: { title: '调度日志', activeMenu: '/monitor/job' },
      },
    ],
  },
  {
    path: '/tool/gen-edit',
    component: Layout,
    hidden: true,
    permissions: ['tool:gen:edit'],
    children: [
      {
        path: 'index/:tableId(\\d+)',
        component: () => import('@/views/tool/gen/editTable'),
        name: 'GenEdit',
        meta: { title: '修改生成配置', activeMenu: '/tool/gen' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes: [...constantRoutes, ...h5Routes],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  },
})

export default router
