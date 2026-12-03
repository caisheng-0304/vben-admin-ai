<script lang="ts" setup>
import { watch } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';

import { addTodayTask, createRequest, restoreAfterCreate } from './demo-data';

defineOptions({ name: 'WorkbenchCreateDrawer' });

const [Form, formApi] = useVbenForm({
  layout: 'vertical',
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入任务名称',
      },
      fieldName: 'name',
      label: '任务名称',
      rules: 'required',
    },
    {
      component: 'Textarea',
      componentProps: {
        placeholder: '选填',
      },
      fieldName: 'description',
      label: '任务说明',
    },
  ],
  showDefaultActions: false,
});

const [Drawer, drawerApi] = useVbenDrawer({
  confirmText: '提交',
  onConfirm: async () => {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const values = await formApi.getValues();
    const name = String(values.name ?? '').trim();
    if (!name) {
      return;
    }
    addTodayTask(name, String(values.description ?? '').trim());
    await formApi.resetForm();
    drawerApi.close();
  },
  onOpenChange(isOpen) {
    if (!isOpen) {
      restoreAfterCreate();
    }
  },
  title: '新建任务',
});

watch(createRequest, (seq) => {
  if (seq > 0) {
    drawerApi.open();
  }
});
</script>

<template>
  <Drawer>
    <Form />
  </Drawer>
</template>
