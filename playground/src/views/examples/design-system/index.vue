<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { Product } from '#/api/examples/design-system';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page, useVbenDrawer } from '@vben/common-ui';

import { Alert, Button } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { listProducts } from '#/api/examples/design-system';

import DetailDrawer from './detail-drawer.vue';

const router = useRouter();
const search = ref('');
const failed = ref(false);
let opener: HTMLElement | undefined;

const [Drawer, drawerApi] = useVbenDrawer({
  connectedComponent: DetailDrawer,
  onOpenChange(isOpen) {
    if (!isOpen) {
      opener?.focus();
    }
  },
});

const gridOptions: VxeTableGridOptions<Product> = {
  columns: [
    { field: 'name', minWidth: 140, title: '商品名称' },
    { field: 'category', minWidth: 90, title: '分类' },
    { slots: { default: 'actions' }, title: '操作', width: 90 },
  ],
  pagerConfig: { pageSize: 2, pageSizes: [2, 4] },
  proxyConfig: {
    ajax: {
      async query({ page }, values: { keyword?: string } = {}) {
        const keyword = values.keyword?.trim() ?? '';
        search.value = keyword;
        failed.value = false;
        try {
          return await listProducts({
            keyword,
            page: page.currentPage,
            pageSize: page.pageSize,
          });
        } catch {
          failed.value = true;
          return { total: 0, items: [] };
        }
      },
    },
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    resetButtonOptions: { content: '重置' },
    schema: [{ component: 'Input', fieldName: 'keyword', label: '商品名称' }],
    submitButtonOptions: { content: '查询' },
    submitOnEnter: true,
    wrapperClass: 'grid-cols-1 md:grid-cols-3',
  },
  gridOptions,
});

function openDetail(event: MouseEvent, id: string) {
  opener = event.currentTarget as HTMLElement;
  drawerApi.setData({ id });
  drawerApi.open();
}

async function clearSearch() {
  await gridApi.formApi.resetForm();
  await gridApi.formApi.validateAndSubmitForm();
}
</script>

<template>
  <Page
    description="查询商品目录或查看单条记录。数据由 Playground Mock 提供。"
    header-class="flex-wrap gap-2"
    title="商品目录"
  >
    <template #extra>
      <Button
        type="primary"
        @click="router.push({ name: 'DesignSystemFormExample' })"
      >
        新增商品
      </Button>
    </template>
    <div class="min-w-0" data-testid="product-list">
      <Grid>
        <template #actions="{ row }">
          <Button
            :aria-label="`查看 ${row.name}`"
            size="small"
            type="link"
            @click="openDetail($event, row.id)"
          >
            查看
          </Button>
        </template>
        <template #empty>
          <div v-if="failed" class="mx-auto w-full max-w-sm p-4">
            <Alert message="商品列表加载失败" show-icon type="error" />
            <Button class="mt-2" @click="gridApi.query({ keyword: search })">
              重试
            </Button>
          </div>
          <div v-else class="text-muted-foreground p-4">
            <p>{{ search ? '没有符合条件的商品' : '暂无商品' }}</p>
            <Button v-if="search" class="mt-2" @click="clearSearch">
              清空筛选
            </Button>
          </div>
        </template>
      </Grid>
    </div>
    <Drawer />
  </Page>
</template>
