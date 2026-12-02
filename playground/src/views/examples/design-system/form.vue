<script lang="ts" setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import { Alert, Button, Card, message } from 'ant-design-vue';

import { useVbenForm, z } from '#/adapter/form';
import { createProduct } from '#/api/examples/design-system';

const router = useRouter();
const submitting = ref(false);
const failure = ref('');
const listRoute = { name: 'DesignSystemListExample' };

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' } },
  async handleSubmit(values) {
    if (submitting.value) return;
    submitting.value = true;
    failure.value = '';
    try {
      await createProduct({
        category: values.category,
        description: values.description,
        name: values.name,
      });
      message.success('商品已新增');
      await router.push(listRoute);
    } catch (error) {
      const statusCode = (error as { statusCode?: number } | undefined)
        ?.statusCode;
      failure.value =
        statusCode === 409
          ? '商品名称已存在，请修改后再保存。'
          : '商品保存失败，请重试。';
    } finally {
      submitting.value = false;
    }
  },
  layout: 'vertical',
  schema: [
    {
      component: 'Input',
      fieldName: 'name',
      label: '商品名称',
      rules: z
        .string()
        .trim()
        .min(1, '请输入商品名称')
        .max(60, '商品名称最多 60 个字符'),
    },
    {
      component: 'Select',
      componentProps: {
        options: [
          { label: '办公', value: '办公' },
          { label: '生活', value: '生活' },
        ],
      },
      fieldName: 'category',
      label: '分类',
      rules: 'selectRequired',
    },
    {
      component: 'Textarea',
      componentProps: { rows: 3 },
      fieldName: 'description',
      label: '说明',
    },
  ],
  showDefaultActions: false,
  submitOnEnter: false,
});
</script>

<template>
  <Page description="填写商品名称和分类。" title="新增商品">
    <Card class="max-w-2xl" data-testid="product-form" title="基本信息">
      <Alert
        v-if="failure"
        :message="failure"
        class="mb-4"
        role="alert"
        show-icon
        type="error"
      />
      <Form />
      <div class="flex flex-wrap justify-end gap-2">
        <Button :disabled="submitting" @click="router.push(listRoute)">
          取消
        </Button>
        <Button
          :disabled="submitting"
          :loading="submitting"
          type="primary"
          @click="formApi.validateAndSubmitForm()"
        >
          保存
        </Button>
      </div>
    </Card>
  </Page>
</template>
