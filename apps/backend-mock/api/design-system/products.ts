import { verifyAccessToken } from '~/utils/jwt-utils';
import { unAuthorizedResponse, useResponseError } from '~/utils/response';

const products = [
  {
    id: '1',
    name: '桌面支架',
    category: '办公',
    description: '适合桌面显示器和笔记本。',
  },
  {
    id: '2',
    name: '收纳盒',
    category: '办公',
    description: '用于收纳小件办公用品。',
  },
  { id: '3', name: '便携水杯', category: '生活', description: '' },
  {
    id: '4',
    name: '折叠伞',
    category: '生活',
    description: '可折叠，便于日常携带。',
  },
];

export default eventHandler(async (event) => {
  if (!verifyAccessToken(event)) {
    return unAuthorizedResponse(event);
  }

  if (getMethod(event) === 'POST') {
    const { category, name, description } = (await readBody(event)) ?? {};
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !['办公', '生活'].includes(category)
    ) {
      setResponseStatus(event, 400);
      return { ...useResponseError('Invalid product'), statusCode: 400 };
    }
    if (products.some((product) => product.name === name.trim())) {
      setResponseStatus(event, 409);
      return { ...useResponseError('Product already exists'), statusCode: 409 };
    }
    products.unshift({
      category,
      description: typeof description === 'string' ? description : '',
      id: globalThis.crypto.randomUUID(),
      name: name.trim(),
    });
    return useResponseSuccess(null);
  }

  const { id, keyword, page, pageSize } = getQuery(event);
  if (typeof id === 'string') {
    return useResponseSuccess(
      products.find((product) => product.id === id) ?? null,
    );
  }

  const name = typeof keyword === 'string' ? keyword.trim() : '';
  const matches = products.filter((product) => product.name.includes(name));
  return usePageResponseSuccess(
    String(page ?? 1),
    String(pageSize ?? 10),
    matches,
  );
});
