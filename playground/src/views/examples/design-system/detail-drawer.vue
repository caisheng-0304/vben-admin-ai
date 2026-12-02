<script lang="ts" setup>
import type { Product } from '#/api/examples/design-system';

import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { Alert, Button } from 'ant-design-vue';

import { getProduct } from '#/api/examples/design-system';

const product = ref<null | Product>(null);
const failed = ref(false);
let request = 0;

const [Drawer, drawerApi] = useVbenDrawer({
  cancelText: '关闭',
  closeOnClickModal: false,
  onOpenChange(isOpen) {
    if (isOpen) {
      void load();
    } else {
      request++;
    }
  },
  openAutoFocus: true,
  showConfirmButton: false,
});

async function load() {
  const current = ++request;
  const { id } = drawerApi.getData<{ id: string }>();
  product.value = null;
  failed.value = false;
  drawerApi.setState({ loading: true });
  try {
    const detail = await getProduct(id);
    if (current === request) product.value = detail;
  } catch {
    if (current === request) failed.value = true;
  } finally {
    if (current === request) drawerApi.setState({ loading: false });
  }
}

const loading = drawerApi.useStore((state) => state.loading);
</script>

<template>
  <Drawer title="商品详情">
    <p v-if="loading" role="status">正在加载商品详情</p>
    <div v-else-if="failed">
      <Alert message="商品详情加载失败" show-icon type="error" />
      <Button class="mt-2" @click="load">重试</Button>
    </div>
    <dl v-else-if="product" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <dt class="text-muted-foreground text-sm">商品名称</dt>
        <dd class="mt-2 break-words font-semibold">{{ product.name }}</dd>
      </div>
      <div>
        <dt class="text-muted-foreground text-sm">分类</dt>
        <dd class="mt-2">{{ product.category }}</dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-muted-foreground text-sm">说明</dt>
        <dd class="mt-2 whitespace-pre-wrap break-words">
          {{ product.description || '—' }}
        </dd>
      </div>
    </dl>
    <p v-else class="text-muted-foreground">该商品不存在</p>
  </Drawer>
</template>
