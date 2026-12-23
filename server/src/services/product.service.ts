import type { Product } from "../types/product.types.js";

const CATEGORY_FEATURED_COUNT = 5;

export function getFeaturedProducts(
  products: Product[],
  featuredProductIds: number[],
): Product[] {
  const productsById = new Map(
    products.map((product) => [product.id, product]),
  );

  return featuredProductIds.flatMap((id) => {
    const product = productsById.get(id);
    return product ? [product] : [];
  });
}

export function getCategories(products: Product[]): string[] {
  return [...new Set(products.map((product) => product.category))]
    .map((category) => category.replace(/\b\w/g, (char) => char.toUpperCase()))
    .sort((left, right) => left.localeCompare(right));
}

export function getCategoryProducts(
  products: Product[],
  category: string,
): Product[] {
  const categoryProducts = products.filter(
    (product) =>
      product.category.toLowerCase() === category.trim().toLowerCase(),
  );
  const uniqueCategoryProducts = [
    ...new Map(
      categoryProducts.map((product) => [product.id, product]),
    ).values(),
  ];
  const featuredProducts = [...uniqueCategoryProducts]
    .sort(
      (left, right) =>
        right.rating.rate - left.rating.rate ||
        right.rating.count - left.rating.count,
    )
    .slice(0, CATEGORY_FEATURED_COUNT);
  const featuredIds = new Set(featuredProducts.map((product) => product.id));
  const remainingProducts = uniqueCategoryProducts.filter(
    (product) => !featuredIds.has(product.id),
  );

  return [...featuredProducts, ...remainingProducts];
}

export function searchProducts(products: Product[], query: string): Product[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return [];
  }

  return products.filter((product) =>
    [product.title, product.description, product.category]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );
}
