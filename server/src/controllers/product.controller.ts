import type { RequestHandler } from "express";
import { loadAppConfig } from "../config/app.config.js";
import { FakeStoreProductRepository } from "../providers/product/fake-store.provider.js";
import {
  getCategories,
  getCategoryProducts,
  getFeaturedProducts,
  searchProducts,
} from "../services/product.service.js";
import { HttpError } from "../utils/http-error.js";

async function loadProducts() {
  const config = loadAppConfig();
  const repository = new FakeStoreProductRepository(config.productsApiBaseUrl);

  return {
    config,
    products: await repository.findAll(),
  };
}

const featured: RequestHandler = async (_req, res) => {
  const { config, products } = await loadProducts();
  res.json(getFeaturedProducts(products, config.featuredProductIds));
};

const categories: RequestHandler = async (_req, res) => {
  const { products } = await loadProducts();
  res.json(getCategories(products));
};

const productsInCategory: RequestHandler = async (req, res) => {
  const category = req.params.category;
  if (typeof category !== "string") {
    throw new HttpError(400, "Category must be a single path value");
  }

  const { products } = await loadProducts();
  res.json(getCategoryProducts(products, category));
};

const search: RequestHandler = async (req, res) => {
  const query = req.query.q;
  if (typeof query !== "string" || !query.trim()) {
    throw new HttpError(400, "A non-empty search query is required");
  }

  const { products } = await loadProducts();
  res.json(searchProducts(products, query));
};

const byId: RequestHandler = async (req, res) => {
  const rawId = req.params.id;
  if (typeof rawId !== "string") {
    throw new HttpError(400, "Product ID must be a single path value");
  }
  const id = Number(rawId);

  const config = loadAppConfig();
  const repository = new FakeStoreProductRepository(config.productsApiBaseUrl);
  const product = await repository.findById(id);
  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  res.json(product);
};

export const productController = {
  featured,
  categories,
  productsInCategory,
  search,
  byId,
};
