import { requestClient } from '#/api/request';

export interface ProductInput {
  category: string;
  description?: string;
  name: string;
}

export interface Product extends ProductInput {
  id: string;
}

const endpoint = '/design-system/products';

export function listProducts(params: {
  keyword?: string;
  page: number;
  pageSize: number;
}) {
  return requestClient.get<{ items: Product[]; total: number }>(endpoint, {
    params,
  });
}

export function getProduct(id: string) {
  return requestClient.get<null | Product>(endpoint, {
    params: { id },
  });
}

export function createProduct(product: ProductInput) {
  return requestClient.post(endpoint, product);
}
