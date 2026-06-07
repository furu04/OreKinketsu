export interface Category {
  id: string
  group_id: string | null
  name: string
  is_ai_suggested: boolean
  confirmed: boolean
}

export interface Product {
  id: string
  jan_code: string | null
  name: string
  image_url: string
  description: string
  category_id: string
  source: 'jan_api' | 'manual' | 'image'
  created_at: string
  updated_at: string
}

export interface Stock {
  id: string
  storage_location_id: string
  product_id: string
  product: Product
  user_uploaded_image_url: string | null
  quantity: number
  low_stock_threshold: number
  ai_tags: string[]
  user_tags: string[]
  updated_at: string
}

export interface StockHistory {
  id: string
  stock_id: string
  user_id: string
  user_display_name?: string
  action: 'purchase' | 'consume'
  quantity: number
  price: number | null
  memo: string | null
  created_at: string
}

export interface PurchaseRequest {
  quantity: number
  price?: number
  memo?: string
}

export interface ConsumeRequest {
  quantity: number
  memo?: string
}

export interface CreateProductRequest {
  name: string
  description?: string
  category_id?: string
  image?: File
}

export interface StorageLocation {
  id: string
  group_id: string
  name: string
  description: string
  created_at: string
}
