import type { Page } from '@playwright/test';

import { createRequire } from 'node:module';
import process from 'node:process';

import { expect, test } from '@playwright/test';

const { version } = createRequire(import.meta.url)('../../package.json') as {
  version: string;
};

const listPath = '/examples/design-system';
const formPath = '/examples/design-system/new';
const apiPattern = '**/design-system/products*';
const products = [
  {
    category: '办公',
    description: '适合桌面显示器和笔记本。',
    id: '1',
    name: '桌面支架',
  },
  {
    category: '办公',
    description: '用于收纳小件办公用品。',
    id: '2',
    name: '收纳盒',
  },
  { category: '生活', description: '', id: '3', name: '便携水杯' },
];

test.use({
  colorScheme: 'light',
  headless: true,
  locale: 'zh-CN',
  timezoneId: 'Asia/Shanghai',
  viewport: { height: 900, width: 1440 },
});

test.skip(
  !!process.env.CI,
  'The pilot is served only by the local development Mock.',
);

test.beforeEach(async ({ page, request }) => {
  // Vite can serve the page while Nitro is still starting.
  await expect
    .poll(
      async () => {
        const response = await request.get('/api/design-system/products');
        return response.status();
      },
      { timeout: 15_000 },
    )
    .toBe(401);

  // Start with a real Mock session. The login form has its own E2E spec.
  const login = await request.post('/api/auth/login', {
    data: { password: '123456', username: 'vben' },
  });
  await expect(login).toBeOK();
  const { data } = (await login.json()) as { data: { accessToken: string } };
  await page.addInitScript(
    ({ accessToken, key }) => {
      localStorage.setItem(key, JSON.stringify({ accessToken }));
    },
    {
      accessToken: data.accessToken,
      key: `vben-web-play-${version}-dev-core-access`,
    },
  );
});

async function useProducts(page: Page) {
  const state = {
    detail: 'ok',
    failList: false,
    saveAttempts: 0,
  };

  await page.route(apiPattern, async (route) => {
    const request = route.request();
    const params = new URL(request.url()).searchParams;
    if (request.method() === 'POST') {
      state.saveAttempts++;
      if (state.saveAttempts === 1) {
        await route.fulfill({ json: { statusCode: 409 }, status: 409 });
        return;
      }
      await route.fulfill({ json: { code: 0, data: null } });
      return;
    }

    const id = params.get('id');
    if ((id && state.detail === 'error') || (!id && state.failList)) {
      await route.fulfill({ json: { statusCode: 500 }, status: 500 });
      return;
    }

    if (id) {
      const data =
        state.detail === 'missing'
          ? null
          : products.find((product) => product.id === id);
      await route.fulfill({ json: { code: 0, data } });
      return;
    }

    const keyword = params.get('keyword') ?? '';
    const matches = products.filter((product) =>
      product.name.includes(keyword),
    );
    const page = Number(params.get('page'));
    const size = Number(params.get('pageSize'));
    const offset = (page - 1) * size;
    await route.fulfill({
      json: {
        code: 0,
        data: {
          total: matches.length,
          items: matches.slice(offset, offset + size),
        },
      },
    });
  });
  return state;
}

test('list filters, resets, and recovers at a narrow viewport', async ({
  page,
}) => {
  const state = await useProducts(page);
  await page.goto(listPath);

  const productList = page.getByTestId('product-list');
  const row = page.getByRole('button', { name: '查看 桌面支架' });
  await expect(row).toBeVisible();
  await expect(productList.getByText('收纳盒', { exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expect(productList.getByText('便携水杯', { exact: true })).toHaveCount(
    0,
  );
  if (process.platform === 'darwin' && process.arch === 'arm64') {
    await expect(productList).toHaveScreenshot('product-list-dark.png');
  }

  const search = page.getByRole('textbox', { name: '商品名称' });
  await search.fill('水杯');
  await page.getByRole('button', { name: /^查\s*询$/ }).click();
  await expect(
    page.getByRole('button', { name: '查看 便携水杯' }),
  ).toBeVisible();

  await search.fill('没有此商品');
  await page.getByRole('button', { name: /^查\s*询$/ }).click();
  await expect(
    productList.getByText('没有符合条件的商品').and(page.locator(':visible')),
  ).toBeVisible();

  await page.setViewportSize({ height: 844, width: 390 });
  state.failList = true;
  await productList.getByRole('button', { name: '清空筛选' }).click();
  await expect(search).toHaveValue('');
  await expect(
    productList
      .getByText('商品列表加载失败', { exact: true })
      .and(page.locator(':visible')),
  ).toBeVisible();
  state.failList = false;
  await productList.getByRole('button', { name: /^重\s*试$/ }).click();
  await expect(row).toBeVisible();
  const bounds = await productList.boundingBox();
  expect(bounds?.width).toBeLessThanOrEqual(390);
});

test('form shows validation and keeps values across a failed save', async ({
  page,
}) => {
  const state = await useProducts(page);
  await page.goto(formPath);

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await page.setViewportSize({ height: 844, width: 390 });

  const form = page.getByTestId('product-form');
  const save = form.getByRole('button', { name: /^保\s*存$/ });
  await save.click();
  await expect(form.getByText('请输入商品名称', { exact: true })).toBeVisible();
  expect(state.saveAttempts).toBe(0);

  const name = form.getByRole('textbox', { name: '商品名称' });
  await name.fill('试点商品');
  const category = form.getByRole('combobox', { name: '分类' });
  await category.press('ArrowDown');
  await category.press('Enter');
  await save.click();
  await expect(
    form.getByText('商品名称已存在，请修改后再保存。'),
  ).toBeVisible();
  await expect(name).toHaveValue('试点商品');
  if (process.platform === 'darwin' && process.arch === 'arm64') {
    await expect(form).toHaveScreenshot('product-form-light-narrow.png');
  }

  await name.fill('试点商品二');
  await save.click();
  await expect(page.getByTestId('product-list')).toBeVisible();
  expect(state.saveAttempts).toBe(2);
});

test('detail retries, closes by keyboard, and clears a previous record', async ({
  page,
}) => {
  const state = await useProducts(page);
  state.detail = 'error';
  await page.goto(listPath);
  const first = page.getByRole('button', { name: '查看 桌面支架' });
  await first.click();

  const dialog = page.getByRole('dialog', { name: '商品详情' });
  await expect(
    dialog.getByText('商品详情加载失败', { exact: true }),
  ).toBeVisible();
  state.detail = 'ok';
  await dialog.getByRole('button', { name: /^重\s*试$/ }).click();
  await expect(dialog.getByText('桌面支架')).toBeVisible();
  if (process.platform === 'darwin' && process.arch === 'arm64') {
    await expect(dialog).toHaveScreenshot('product-detail-dark.png');
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();

  state.detail = 'missing';
  await page.setViewportSize({ height: 844, width: 390 });
  await page.getByRole('button', { name: '查看 收纳盒' }).click();
  await expect(dialog.getByText('该商品不存在')).toBeVisible();
  await expect(dialog.getByText('桌面支架')).toHaveCount(0);
  const bounds = await dialog.boundingBox();
  expect(bounds?.width).toBeLessThanOrEqual(390);
  await dialog.getByRole('button', { name: /^关\s*闭$/ }).click();
  await expect(dialog).toBeHidden();
});
