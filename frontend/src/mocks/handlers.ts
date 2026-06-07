import { http, HttpResponse } from 'msw'
import type { Group, GroupMember } from '@/types/group'
import type { Product, Stock, StockHistory, StorageLocation } from '@/types/product'

// インメモリでデータを保持（ページをリロードするまで状態が保存されます）
const groups: Group[] = [
  {
    id: 'group-1',
    name: '家族グループ',
    invite_code: 'XYZ123',
    owner_id: 'user-123',
    created_at: new Date().toISOString()
  }
];

const products: Product[] = [
  {
    id: 'product-1',
    name: 'トイレットペーパー',
    description: '12ロール入り',
    jan_code: '4900000000001',
    image_url: '',
    category_id: 'cat-1',
    source: 'manual',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'product-2',
    name: '牛乳',
    description: '1リットル',
    jan_code: '4900000000002',
    image_url: '',
    category_id: 'cat-2',
    source: 'manual',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'product-3',
    name: 'シャンプー',
    description: '詰め替え用500ml',
    jan_code: '4900000000003',
    image_url: '',
    category_id: 'cat-3',
    source: 'manual',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'product-4',
    name: 'お米',
    description: '5kg',
    jan_code: '4900000000004',
    image_url: '',
    category_id: 'cat-2',
    source: 'manual',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const storageLocations: StorageLocation[] = [
  {
    id: 'location-1',
    group_id: 'group-1',
    name: '冷蔵庫',
    description: 'キッチンの冷蔵庫',
    created_at: new Date().toISOString()
  },
  {
    id: 'location-2',
    group_id: 'group-1',
    name: 'パントリー',
    description: '食品庫',
    created_at: new Date().toISOString()
  },
  {
    id: 'location-3',
    group_id: 'group-1',
    name: '洗面所',
    description: '洗面所の収納棚',
    created_at: new Date().toISOString()
  }
];

const stocks: Stock[] = [
  {
    id: 'stock-1',
    storage_location_id: 'location-3',
    product_id: 'product-1',
    product: products[0],
    user_uploaded_image_url: null,
    quantity: 2,
    ai_tags: [],
    user_tags: ['日用品', '備蓄'],
    low_stock_threshold: 0,
    updated_at: new Date().toISOString()
  },
  {
    id: 'stock-2',
    storage_location_id: 'location-1',
    product_id: 'product-2',
    product: products[1],
    user_uploaded_image_url: null,
    quantity: 3,
    ai_tags: [],
    user_tags: ['食品', '毎日'],
    low_stock_threshold: 0,
    updated_at: new Date().toISOString()
  },
  {
    id: 'stock-3',
    storage_location_id: 'location-3',
    product_id: 'product-3',
    product: products[2],
    user_uploaded_image_url: null,
    quantity: 1,
    ai_tags: [],
    user_tags: ['日用品'],
    low_stock_threshold: 0,
    updated_at: new Date().toISOString()
  },
  {
    id: 'stock-4',
    storage_location_id: 'location-2',
    product_id: 'product-4',
    product: products[3],
    user_uploaded_image_url: null,
    quantity: 5,
    ai_tags: [],
    user_tags: ['食品', '備蓄'],
    low_stock_threshold: 0,
    updated_at: new Date().toISOString()
  }
]

const histories: StockHistory[] = [
  {
    id: 'hist-1',
    stock_id: 'stock-1',
    user_id: 'user-123',
    action: 'purchase',
    quantity: 2,
    price: 500,
    memo: '最初の購入',
    created_at: new Date().toISOString()
  }
];

const groupMembers: GroupMember[] = [
  {
    group_id: 'group-1',
    user_id: 'user-123',
    role: 'owner',
    status: 'approved',
    requested_at: new Date().toISOString(),
    joined_at: new Date().toISOString()
  },
  {
    group_id: 'group-1',
    user_id: 'user-456',
    role: 'member',
    status: 'approved',
    requested_at: new Date().toISOString(),
    joined_at: new Date().toISOString()
  }
];

const groupRequests: GroupMember[] = [
  {
    group_id: 'group-1',
    user_id: 'user-789',
    role: 'member',
    status: 'pending',
    requested_at: new Date().toISOString(),
    joined_at: null,
    user: {
      id: 'user-789',
      display_name: '参加希望者',
      email: 'pending@example.com',
    }
  }
];

export const handlers = [
  // ============================
  // Auth & Users
  // ============================
  http.post('/api/v1/auth/login', async () => {
    return HttpResponse.json({
      user: { 
        id: 'user-123', 
        email: 'test@example.com', 
        display_name: 'テストユーザー',
        bio: '',
        avatar_url: '',
        role: 'user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      access_token: 'dummy-access-token-12345',
      token_type: 'bearer'
    })
  }),

  http.get('/api/v1/users/me', async () => {
    return HttpResponse.json({
      id: 'user-123', 
      email: 'test@example.com', 
      display_name: 'テストユーザー',
      bio: '',
      avatar_url: '',
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
  }),

  // ============================
  // Groups
  // ============================
  // 自分が所属しているグループ一覧を取得
  http.get('/api/v1/groups', async () => {
    return HttpResponse.json({ groups })
  }),

  // 特定のグループ詳細を取得
  http.get('/api/v1/groups/:groupId', async ({ params }) => {
    const { groupId } = params
    const group = groups.find(g => g.id === groupId)
    if (!group) {
      return new HttpResponse(null, { status: 404 })
    }
    return HttpResponse.json({ group })
  }),

  // 新規グループの作成
  http.post('/api/v1/groups', async ({ request }) => {
    const data = await request.json() as { name: string; description?: string };
    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name: data.name,
      invite_code: `INV-${Date.now().toString().slice(-6)}`,
      owner_id: 'user-123',
      created_at: new Date().toISOString()
    };
    groups.push(newGroup);
    groupMembers.push({
      group_id: newGroup.id,
      user_id: 'user-123',
      role: 'owner',
      status: 'approved',
      requested_at: new Date().toISOString(),
      joined_at: new Date().toISOString()
    });
    return HttpResponse.json({ group: newGroup }, { status: 201 })
  }),

  // グループ参加申請
  http.post('/api/v1/groups/join', async ({ request }) => {
    const data = await request.json() as { invite_code: string }
    const group = groups.find(g => g.invite_code === data.invite_code)
    if (!group) {
      return HttpResponse.json({ error: 'invalid invite code' }, { status: 400 })
    }
    const newRequest: GroupMember = {
      group_id: group.id,
      user_id: 'user-123',
      role: 'member',
      status: 'pending',
      requested_at: new Date().toISOString(),
      joined_at: null,
      user: {
        id: 'user-123',
        display_name: 'テストユーザー',
        email: 'test@example.com',
      }
    }
    groupRequests.push(newRequest)
    return HttpResponse.json({ member: newRequest }, { status: 201 })
  }),

  // ============================
  // Members & Requests
  // ============================
  // メンバー取得
  http.get('/api/v1/groups/:groupId/members', async ({ params }) => {
    const { groupId } = params
    const members = groupMembers.filter(m => m.group_id === groupId && m.status === 'approved')
    return HttpResponse.json({ members })
  }),

  // 保留中のリクエスト取得
  http.get('/api/v1/groups/:groupId/requests', async ({ params }) => {
    const { groupId } = params
    const requests = groupRequests.filter(r => r.group_id === groupId)
    return HttpResponse.json({ requests })
  }),

  // リクエスト承認
  http.put('/api/v1/groups/:groupId/requests/:userId/approve', async ({ params }) => {
    const { groupId, userId } = params
    const requestIndex = groupRequests.findIndex(r => r.group_id === groupId && r.user_id === userId)
    if (requestIndex !== -1) {
      groupRequests.splice(requestIndex, 1)
      groupMembers.push({
        group_id: groupId as string,
        user_id: userId as string,
        role: 'member',
        status: 'approved',
        requested_at: new Date().toISOString(),
        joined_at: new Date().toISOString()
      })
    }
    return HttpResponse.json({}, { status: 200 })
  }),

  // リクエスト拒否
  http.put('/api/v1/groups/:groupId/requests/:userId/reject', async ({ params }) => {
    const { groupId, userId } = params
    const requestIndex = groupRequests.findIndex(r => r.group_id === groupId && r.user_id === userId)
    if (requestIndex !== -1) {
      groupRequests.splice(requestIndex, 1)
    }
    return HttpResponse.json({}, { status: 200 })
  }),

  // メンバー除外
  http.delete('/api/v1/groups/:groupId/members/:userId', async ({ params }) => {
    const { groupId, userId } = params
    const memberIndex = groupMembers.findIndex(m => m.group_id === groupId && m.user_id === userId)
    if (memberIndex !== -1) {
      groupMembers.splice(memberIndex, 1)
    }
    return HttpResponse.json({}, { status: 200 })
  }),

  // ============================
  // Products & Stocks (商品・在庫)
  // ============================
  // グループ内の在庫一覧を取得
  http.get('/api/v1/groups/:groupId/stocks', async () => {
    return HttpResponse.json({ stocks })
  }),

  // 特定保管場所の在庫一覧を取得
  http.get('/api/v1/groups/:groupId/locations/:locationId/stocks', async ({ params }) => {
    const { locationId } = params
    const locationStocks = stocks.filter(s => s.storage_location_id === locationId)
    return HttpResponse.json({ stocks: locationStocks })
  }),

  // 新規商品の登録
  http.post('/api/v1/groups/:groupId/products', async () => {
    // 疑似的にリクエストからデータを取得する (JSON版のモック)
    // ※今回はFormDataでもJSONとしてごまかして返します
    const baseProduct: Product = {
      id: `product-${Date.now()}`,
      name: '新規追加商品', // FormData対応が複雑なため仮の名前を入れています
      description: 'テスト用の登録データです',
      jan_code: '4900000000000',
      image_url: '',
      category_id: 'cat-1',
      source: 'manual',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    products.push(baseProduct);
    
    // 同時にStockにも追加する（通常はバックエンドがやってくれる処理）
    stocks.push({
      id: `stock-${Date.now()}`,
      storage_location_id: 'location-1',
      product_id: baseProduct.id,
      product: baseProduct,
      user_uploaded_image_url: null,
      quantity: 1,
      ai_tags: [],
      user_tags: [],
      low_stock_threshold: 0,
      updated_at: baseProduct.created_at
    });

    return HttpResponse.json({ product: baseProduct }, { status: 201 })
  }),

  // 特定の在庫詳細を取得
  http.get('/api/v1/groups/:groupId/stocks/:stockId', async ({ params }) => {
    const { stockId } = params
    const stock = stocks.find(s => s.id === stockId)
    if (!stock) return new HttpResponse(null, { status: 404 })
    return HttpResponse.json({ stock })
  }),

  // 特定の在庫の履歴を取得
  http.get('/api/v1/groups/:groupId/stocks/:stockId/history', async ({ params }) => {
    const { stockId } = params
    const stockHistories = histories.filter(h => h.stock_id === stockId)
    return HttpResponse.json({ history: stockHistories })
  }),

  // ============================
  // Storage Locations (保管場所)
  // ============================
  // 全グループの保管場所一覧を取得
  http.get('/api/v1/locations', async () => {
    return HttpResponse.json({ locations: storageLocations })
  }),

  // 特定グループの保管場所一覧を取得
  http.get('/api/v1/groups/:groupId/locations', async ({ params }) => {
    const { groupId } = params
    const locations = storageLocations.filter(l => l.group_id === groupId)
    return HttpResponse.json({ locations })
  }),

  // 特定の保管場所詳細を取得
  http.get('/api/v1/groups/:groupId/locations/:locationId', async ({ params }) => {
    const { locationId } = params
    const location = storageLocations.find(l => l.id === locationId)
    if (!location) return new HttpResponse(null, { status: 404 })
    return HttpResponse.json({ location })
  }),

  // 保管場所を作成
  http.post('/api/v1/groups/:groupId/locations', async ({ params, request }) => {
    const { groupId } = params
    const data = await request.json() as { name: string; description?: string }
    const newLocation: StorageLocation = {
      id: `location-${Date.now()}`,
      group_id: groupId as string,
      name: data.name,
      description: data.description || '',
      created_at: new Date().toISOString()
    }
    storageLocations.push(newLocation)
    return HttpResponse.json({ location: newLocation }, { status: 201 })
  }),

  // 保管場所を更新
  http.put('/api/v1/groups/:groupId/locations/:locationId', async ({ params, request }) => {
    const { locationId } = params
    const data = await request.json() as { name: string; description?: string }
    const location = storageLocations.find(l => l.id === locationId)
    if (!location) return new HttpResponse(null, { status: 404 })
    
    location.name = data.name
    location.description = data.description || ''
    return HttpResponse.json({ location })
  }),

  // 保管場所を削除
  http.delete('/api/v1/groups/:groupId/locations/:locationId', async ({ params }) => {
    const { locationId } = params
    const index = storageLocations.findIndex(l => l.id === locationId)
    if (index !== -1) {
      storageLocations.splice(index, 1)
    }
    return HttpResponse.json({}, { status: 200 })
  }),

  // 在庫エントリを作成
  http.post('/api/v1/groups/:groupId/locations/:locationId/stocks', async ({ params, request }) => {
    const { locationId } = params
    const data = await request.json() as { product_id: string }
    const product = products.find(p => p.id === data.product_id)
    if (!product) return new HttpResponse(null, { status: 404 })
    
    const newStock: Stock = {
      id: `stock-${Date.now()}`,
      storage_location_id: locationId as string,
      product_id: product.id,
      product: product,
      user_uploaded_image_url: null,
      quantity: 0,
      ai_tags: [],
      user_tags: [],
      low_stock_threshold: 0,
      updated_at: new Date().toISOString()
    }
    stocks.push(newStock)
    return HttpResponse.json({ stock: newStock }, { status: 201 })
  }),

  // 購入記録
  http.post('/api/v1/groups/:groupId/locations/:locationId/stocks/:stockId/purchase', async ({ params, request }) => {
    const { stockId } = params
    const data = await request.json() as { quantity: number; price: number; memo?: string }
    const stock = stocks.find(s => s.id === stockId)
    if (stock) {
      stock.quantity += data.quantity
      histories.unshift({
        id: `hist-${Date.now()}`,
        stock_id: stock.id,
        user_id: 'user-123',
        action: 'purchase',
        quantity: data.quantity,
        price: data.price,
        memo: data.memo || null,
        created_at: new Date().toISOString()
      })
    }
    return HttpResponse.json({}, { status: 200 })
  }),

  // 消費記録
  http.post('/api/v1/groups/:groupId/locations/:locationId/stocks/:stockId/consume', async ({ params, request }) => {
    const { stockId } = params
    const data = await request.json() as { quantity: number; memo?: string }
    const stock = stocks.find(s => s.id === stockId)
    if (stock) {
      stock.quantity = Math.max(0, stock.quantity - data.quantity)
      histories.unshift({
        id: `hist-${Date.now()}`,
        stock_id: stock.id,
        user_id: 'user-123',
        action: 'consume',
        quantity: data.quantity,
        price: null,
        memo: data.memo || null,
        created_at: new Date().toISOString()
      })
    }
    return HttpResponse.json({}, { status: 200 })
  }),
]
