const BasicLayout = () => import('./basic.vue');
const AuthPageLayout = () => import('./auth.vue');
const WorkbenchLayout = () => import('./workbench-layout.vue');

const IFrameView = () => import('@vben/layouts').then((m) => m.IFrameView);

export { AuthPageLayout, BasicLayout, IFrameView, WorkbenchLayout };
