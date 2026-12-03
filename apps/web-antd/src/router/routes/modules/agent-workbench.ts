import type { RouteRecordRaw } from 'vue-router';

import { WorkbenchLayout } from '#/layouts';

const routes: RouteRecordRaw[] = [
  {
    component: WorkbenchLayout,
    meta: {
      icon: 'lucide:bot',
      order: -1,
      title: '智能体工作台',
    },
    name: 'Agent',
    path: '/agent',
    redirect: '/agent/workbench',
    children: [
      {
        name: 'AgentWorkbench',
        path: '/agent/workbench',
        component: () => import('#/views/agent-workbench/index.vue'),
        meta: {
          affixTab: true,
          icon: 'carbon:workspace',
          title: '工作台',
        },
      },
      {
        name: 'AgentEmployees',
        path: '/agent/employees',
        component: () => import('#/views/agent-workbench/placeholder.vue'),
        meta: {
          icon: 'lucide:users',
          title: '数字员工',
        },
      },
      {
        name: 'AgentSkills',
        path: '/agent/skills',
        component: () => import('#/views/agent-workbench/placeholder.vue'),
        meta: {
          icon: 'lucide:sparkles',
          title: '技能库',
        },
      },
      {
        name: 'AgentLibrary',
        path: '/agent/library',
        component: () => import('#/views/agent-workbench/placeholder.vue'),
        meta: {
          icon: 'lucide:library',
          title: '资料库',
        },
      },
    ],
  },
];

export default routes;
