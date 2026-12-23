import { z } from 'zod'

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string(),
  price: z.number().nonnegative(),
  image: z.string().url(),
  category: z.string().min(1),
  rating: z.object({
    rate: z.number().min(0).max(5),
    count: z.number().int().nonnegative(),
  }),
})

export const ProductsSchema = z.array(ProductSchema)
export const CategoriesSchema = z.array(z.string())

export type Product = z.infer<typeof ProductSchema>
