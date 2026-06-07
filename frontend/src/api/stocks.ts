import { apiClient, apiClientWithFile } from './client'
import type {
  Product,
  Stock,
  StockHistory,
  PurchaseRequest,
  ConsumeRequest,
  CreateProductRequest,
} from '@/types'

// バックエンドから返される Stock のタグが JSON 文字列形式
interface RawStock extends Omit<Stock, 'ai_tags' | 'user_tags'> {
  ai_tags: string | string[]
  user_tags: string | string[]
}

// Stock データの ai_tags と user_tags を JSON 文字列から配列に変換
function safeParseTags(tags: string | string[]): string[] {
  // すでに配列の場合は文字列のみを抽出して返す
  if (Array.isArray(tags)) {
    return tags.filter((tag): tag is string => typeof tag === 'string')
  }

  // 文字列の場合は JSON パースを試みる
  try {
    const parsed = JSON.parse(tags)
    if (Array.isArray(parsed)) {
      return parsed.filter((tag): tag is string => typeof tag === 'string')
    }
    // 配列でない場合は空配列にフォールバック
    return []
  } catch {
    // パースに失敗した場合は空配列にフォールバック
    return []
  }
}

function parseStockTags(stock: RawStock): Stock {
  return {
    ...stock,
    ai_tags: safeParseTags(stock.ai_tags),
    user_tags: safeParseTags(stock.user_tags),
  }
}

// Stock 配列のタグを一括パース
function parseMultipleStocks(stocks: RawStock[]): Stock[] {
  return stocks.map(parseStockTags)
}

export const stockApi = {
  async searchProducts(query: string): Promise<Product[]> {
    const res = await apiClient<{ products: Product[] }>(`/products/search?q=${encodeURIComponent(query)}`)
    return res.products
  },

  async createProduct(
    groupId: string,
    data: CreateProductRequest
  ): Promise<Product> {
    if (data.image) {
      const formData = new FormData()
      formData.append('name', data.name)
      if (data.description) formData.append('description', data.description)
      if (data.category_id) formData.append('category_id', data.category_id)
      formData.append('image', data.image)
      const res = await apiClientWithFile<{ product: Product }>(`/groups/${groupId}/products`, formData)
      return res.product
    }

    const res = await apiClient<{ product: Product }>(`/groups/${groupId}/products`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return res.product
  },

  async uploadProductImage(
    groupId: string,
    image: File
  ): Promise<Product> {
    const formData = new FormData()
    formData.append('image', image)
    const res = await apiClientWithFile<{ product: Product }>(`/groups/${groupId}/products/image`, formData)
    return res.product
  },

  async getStocks(groupId: string): Promise<Stock[]> {
    const res = await apiClient<{ stocks: RawStock[] }>(`/groups/${groupId}/stocks`)
    return parseMultipleStocks(res.stocks)
  },

  async getLocationStocks(groupId: string, locationId: string): Promise<Stock[]> {
    const res = await apiClient<{ stocks: RawStock[] }>(`/groups/${groupId}/locations/${locationId}/stocks`)
    return parseMultipleStocks(res.stocks)
  },

  async addStock(groupId: string, locationId: string, productId: string): Promise<Stock> {
    const res = await apiClient<{ stock: RawStock }>(`/groups/${groupId}/locations/${locationId}/stocks`, {
      method: 'POST',
      body: JSON.stringify({ product_id: productId }),
    })
    return parseStockTags(res.stock)
  },

  async getStock(groupId: string, locationId: string, stockId: string): Promise<Stock> {
    const res = await apiClient<{ stock: RawStock }>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}`)
    return parseStockTags(res.stock)
  },

  async purchaseStock(
    groupId: string,
    locationId: string,
    stockId: string,
    data: PurchaseRequest
  ): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}/purchase`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async consumeStock(
    groupId: string,
    locationId: string,
    stockId: string,
    data: ConsumeRequest
  ): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}/consume`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async updateStock(
    groupId: string, 
    locationId: string, 
    stockId: string, 
    userTags?: string[], 
    lowStockThreshold?: number
  ): Promise<Stock> {
    const body: Record<string, any> = {}
    if (userTags !== undefined) body.user_tags = userTags
    if (lowStockThreshold !== undefined) body.low_stock_threshold = lowStockThreshold

    const res = await apiClient<{ stock: RawStock }>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    })
    return parseStockTags(res.stock)
  },

  async moveStock(groupId: string, locationId: string, stockId: string, targetLocationId: string): Promise<Stock> {
    const res = await apiClient<{ stock: RawStock }>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}/move`, {
      method: 'POST',
      body: JSON.stringify({ target_location_id: targetLocationId }),
    })
    return parseStockTags(res.stock)
  },

  async getStockHistory(
    groupId: string,
    locationId: string,
    stockId: string
  ): Promise<StockHistory[]> {
    const res = await apiClient<{ history: StockHistory[] }>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}/history`)
    return res.history
  },

  async deleteStock(
    groupId: string,
    locationId: string,
    stockId: string
  ): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}`, {
      method: 'DELETE',
    })
  },

  async updateProduct(
    groupId: string,
    productId: string,
    data: { name?: string; description?: string },
    image?: File
  ): Promise<Product> {
    if (image) {
      const formData = new FormData()
      if (data.name) formData.append('name', data.name)
      if (data.description) formData.append('description', data.description)
      formData.append('image', image)
      const res = await apiClientWithFile<{ product: Product }>(`/groups/${groupId}/products/${productId}`, formData, { method: 'PUT' })
      return res.product
    }

    const res = await apiClient<{ product: Product }>(`/groups/${groupId}/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return res.product
  },

  async deleteHistory(
    groupId: string,
    locationId: string,
    stockId: string,
    historyId: string
  ): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/locations/${locationId}/stocks/${stockId}/history/${historyId}`, {
      method: 'DELETE',
    })
  },

  async aiSearch(groupId: string, query: string): Promise<{ stocks: Stock[]; message: string; remaining: number }> {
    return apiClient<{ stocks: Stock[]; message: string; remaining: number }>(`/groups/${groupId}/ai-search`, {
      method: 'POST',
      body: JSON.stringify({ query }),
    })
  },
}
