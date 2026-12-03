<script lang="ts" setup>
import type { NotificationItem } from '@vben/layouts';

import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { AuthenticationLoginExpiredModal, useVbenModal } from '@vben/common-ui';
import { useWatermark } from '@vben/hooks';
import { createIconifyIcon } from '@vben/icons';
import { LockScreen, LockScreenModal, Preferences } from '@vben/layouts';
import { preferences } from '@vben/preferences';
import { useAccessStore, useLockStore, useUserStore } from '@vben/stores';

import { onClickOutside, useBreakpoints, useEventListener } from '@vueuse/core';
import { Avatar, Badge, Button, Drawer, Input, Tag } from 'ant-design-vue';

import { APP_HOME_PATH } from '#/router/home';
import { useAuthStore } from '#/store';
import LoginForm from '#/views/_core/authentication/login.vue';
import WorkbenchCreateDrawer from '#/views/agent-workbench/create-drawer.vue';
import {
  historyGroups,
  requestCreate,
  requestDetail,
  searchKeyword,
  submitSearch,
} from '#/views/agent-workbench/demo-data';
import WorkbenchDetailDrawer from '#/views/agent-workbench/detail-drawer.vue';

import WorkbenchHistory from './workbench-history.vue';

defineOptions({ name: 'WorkbenchLayout' });

const BellIcon = createIconifyIcon('lucide:bell');
const LogoutIcon = createIconifyIcon('lucide:log-out');
const MenuIcon = createIconifyIcon('lucide:menu');
const PlusIcon = createIconifyIcon('lucide:plus');
const SearchIcon = createIconifyIcon('lucide:search');
const SettingsIcon = createIconifyIcon('lucide:settings');

const route = useRoute();
const router = useRouter();
const accessStore = useAccessStore();
const authStore = useAuthStore();
const userStore = useUserStore();
const lockStore = useLockStore();
const { destroyWatermark, updateWatermark } = useWatermark();

const breakpoints = useBreakpoints({ desktop: 1200, tablet: 768 });
const isDesktop = breakpoints.greaterOrEqual('desktop');
const isTabletUp = breakpoints.greaterOrEqual('tablet');

const navOpen = ref(false);
const searchOpen = ref(false);
const openPanel = ref<'account' | 'notice' | null>(null);
const panelRoot = ref<HTMLElement>();

const notifications = ref<NotificationItem[]>([
  {
    avatar: preferences.app.defaultAvatar,
    date: '3小时前',
    isRead: false,
    message: '有一条待处理的演示通知',
    title: '任务提醒',
  },
]);

function rememberTrigger() {
  const active = document.activeElement;
  const scroller =
    active instanceof HTMLElement ? active.closest('.overflow-y-auto') : null;
  const top = scroller instanceof HTMLElement ? scroller.scrollTop : 0;
  return () => {
    if (scroller instanceof HTMLElement) {
      scroller.scrollTop = top;
    }
    if (active instanceof HTMLElement) {
      active.focus();
    }
  };
}

function openCreate() {
  requestCreate(rememberTrigger());
}

function openHistory(id: string) {
  requestDetail(id, 'view', undefined, rememberTrigger());
}

function onSearch(value: string) {
  submitSearch(value);
  if (route.path !== APP_HOME_PATH) {
    void router.push(APP_HOME_PATH);
  }
}

watch(searchKeyword, (value) => {
  if (!value.trim()) {
    submitSearch('');
  }
});

const avatar = computed(
  () => userStore.userInfo?.avatar ?? preferences.app.defaultAvatar,
);
const realName = computed(() => userStore.userInfo?.realName || '用户');
const hasUnread = computed(() =>
  notifications.value.some((item) => !item.isRead),
);
const navItems = computed(() => {
  const agent = accessStore.accessMenus.find((item) => item.path === '/agent');
  const items = agent?.children?.length
    ? agent.children
    : accessStore.accessMenus;
  return items.filter((item) => item.show !== false);
});

const [LockModal, lockModalApi] = useVbenModal({
  connectedComponent: LockScreenModal,
});

function togglePanel(panel: 'account' | 'notice') {
  openPanel.value = openPanel.value === panel ? null : panel;
}

function closePanel() {
  openPanel.value = null;
}

async function handleLogout() {
  closePanel();
  await authStore.logout(false);
}

function handleLock() {
  closePanel();
  lockModalApi.open();
}

function handleSubmitLock(password: string) {
  lockModalApi.close();
  lockStore.lockScreen(password);
}

function openNav(path: string) {
  navOpen.value = false;
  void router.push(path);
}

onClickOutside(panelRoot, closePanel);
useEventListener(window, 'keydown', (event) => {
  if (event.key === 'Escape') {
    closePanel();
    searchOpen.value = false;
  }
});

watch(
  () => preferences.app.watermark,
  async (enable) => {
    if (enable) {
      await updateWatermark({
        content: `${userStore.userInfo?.username ?? ''}`,
      });
    } else {
      destroyWatermark();
    }
  },
  { immediate: true },
);
</script>

<template>
  <div class="bg-background text-foreground flex h-dvh flex-col">
    <header
      class="border-border bg-background relative z-30 flex h-14 shrink-0 items-center gap-3 border-b px-4"
    >
      <Button
        v-if="!isTabletUp"
        aria-label="打开导航"
        type="text"
        @click="navOpen = true"
      >
        <MenuIcon class="size-4" />
      </Button>
      <img
        :alt="preferences.app.name"
        :src="preferences.logo.source"
        class="size-8 shrink-0 rounded-md"
      />
      <span class="shrink-0 text-base font-semibold">
        {{ preferences.app.name }}
      </span>
      <Tag class="shrink-0">Beta</Tag>
      <div class="min-w-0 flex-1">
        <Button
          v-if="!isTabletUp && !searchOpen"
          aria-label="搜索"
          type="text"
          @click="searchOpen = true"
        >
          <SearchIcon class="size-4" />
        </Button>
        <Input.Search
          v-else
          v-model:value="searchKeyword"
          :class="isDesktop ? 'max-w-md' : 'max-w-40'"
          allow-clear
          placeholder="搜索任务"
          @search="onSearch"
        />
      </div>
      <div ref="panelRoot" class="relative flex shrink-0 items-center gap-2">
        <Preferences>
          <Button aria-label="偏好设置" type="text">
            <SettingsIcon class="size-4" />
          </Button>
        </Preferences>
        <Badge :dot="hasUnread">
          <Button aria-label="通知" type="text" @click="togglePanel('notice')">
            <BellIcon class="size-4" />
          </Button>
        </Badge>
        <Button aria-label="账户" type="text" @click="togglePanel('account')">
          <Avatar :size="28" :src="avatar" />
        </Button>
        <span v-if="isDesktop" class="text-sm">{{ realName }}</span>
        <div
          v-if="openPanel"
          class="border-border bg-popover text-popover-foreground absolute right-0 top-12 z-40 w-80 rounded-md border p-3 shadow-md"
        >
          <template v-if="openPanel === 'notice'">
            <p class="mb-2 text-sm font-semibold">通知</p>
            <article
              v-for="item in notifications"
              :key="item.title"
              class="py-2"
            >
              <p class="text-sm">{{ item.title }}</p>
              <p class="text-muted-foreground text-sm">{{ item.message }}</p>
              <p class="text-muted-foreground text-xs">
                {{ item.date }} · {{ item.isRead ? '已读' : '未读' }}
              </p>
            </article>
          </template>
          <template v-else>
            <p class="mb-2 text-sm font-semibold">{{ realName }}</p>
            <Button
              v-if="preferences.widget.lockScreen"
              block
              class="mb-2"
              type="text"
              @click="handleLock"
            >
              锁屏
            </Button>
            <Button block danger type="text" @click="handleLogout">
              <LogoutIcon class="size-4" />
              退出
            </Button>
          </template>
        </div>
      </div>
    </header>

    <div class="flex min-h-0 flex-1">
      <aside
        v-if="isTabletUp"
        :class="isDesktop ? 'w-[256px]' : 'w-[208px]'"
        class="border-border flex h-full shrink-0 flex-col border-r"
      >
        <div class="p-3">
          <Button
            block
            class="workbench-create-button gap-2"
            type="primary"
            @click="openCreate"
          >
            <PlusIcon aria-hidden="true" class="size-4" />
            新建任务
          </Button>
        </div>
        <nav class="flex flex-col gap-1 px-2">
          <button
            v-for="item in navItems"
            :key="item.path"
            :class="
              route.path === item.path
                ? 'bg-accent text-accent-foreground'
                : 'hover:bg-accent'
            "
            class="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm"
            type="button"
            @click="openNav(item.path)"
          >
            {{ item.name }}
          </button>
        </nav>
        <WorkbenchHistory :groups="historyGroups" @select="openHistory" />
      </aside>
      <main
        :class="isTabletUp ? 'overflow-hidden' : 'overflow-y-auto'"
        class="flex min-h-0 min-w-0 flex-1 flex-col"
      >
        <router-view />
      </main>
    </div>

    <Drawer
      v-model:open="navOpen"
      :body-style="{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        padding: '12px',
      }"
      :keyboard="false"
      :width="256"
      placement="left"
      title="导航"
    >
      <div class="mb-3">
        <Button
          block
          class="workbench-create-button gap-2"
          type="primary"
          @click="openCreate"
        >
          <PlusIcon aria-hidden="true" class="size-4" />
          新建任务
        </Button>
      </div>
      <nav class="mb-2 flex flex-col gap-1">
        <button
          v-for="item in navItems"
          :key="item.path"
          class="hover:bg-accent rounded-md px-3 py-2 text-left text-sm"
          type="button"
          @click="openNav(item.path)"
        >
          {{ item.name }}
        </button>
      </nav>
      <WorkbenchHistory :groups="historyGroups" @select="openHistory" />
    </Drawer>

    <LockModal :avatar="avatar" :text="realName" @submit="handleSubmitLock" />
    <LockScreen
      v-if="lockStore.isLockScreen"
      :avatar="avatar"
      @to-login="handleLogout"
    />
    <WorkbenchCreateDrawer />
    <WorkbenchDetailDrawer />
    <AuthenticationLoginExpiredModal
      v-model:open="accessStore.loginExpired"
      :avatar="avatar"
    >
      <LoginForm />
    </AuthenticationLoginExpiredModal>
  </div>
</template>

<style scoped>
.workbench-create-button {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
