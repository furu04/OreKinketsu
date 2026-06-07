import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MuiButton from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import LoadingButton from '@mui/lab/LoadingButton'
import IconButton from '@mui/material/IconButton'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import ImageNotSupportedIcon from '@mui/icons-material/ImageNotSupported'
import LocalOfferIcon from '@mui/icons-material/LocalOffer'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { StockTransactionModal } from '@/components/modals'
import { useFetch, useAsync } from '@/hooks'
import { stockApi } from '@/api'
import { getImageUrl } from '@/api/client'

export function StockDetailPage() {
  const { gid, lid, sid } = useParams<{ gid: string; lid: string; sid: string }>()
  const navigate = useNavigate()
  const [transactionModalOpen, setTransactionModalOpen] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [editingSettings, setEditingSettings] = useState(false)
  const [pendingTags, setPendingTags] = useState<string[]>([])
  const [pendingThreshold, setPendingThreshold] = useState<number>(0)
  const [editingProduct, setEditingProduct] = useState(false)
  const [editProductName, setEditProductName] = useState('')
  const [editProductDescription, setEditProductDescription] = useState('')
  const [editProductImage, setEditProductImage] = useState<File | null>(null)
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null)
  const [editImageError, setEditImageError] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [historyToDelete, setHistoryToDelete] = useState<string | null>(null)

  const [imgError, setImgError] = useState(false)
  const [snack, setSnack] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' })

  const { data: stock, loading, refetch } = useFetch(
    () => stockApi.getStock(gid!, lid!, sid!),
    [gid, lid, sid]
  )

  const { data: history, refetch: refetchHistory } = useFetch(
    () => stockApi.getStockHistory(gid!, lid!, sid!),
    [gid, lid, sid]
  )

  const { execute: updateSettings, loading: savingSettings } = useAsync(
    async () => stockApi.updateStock(gid!, stock!.storage_location_id, sid!, pendingTags, pendingThreshold),
    {
      onSuccess: () => {
        setEditingSettings(false)
        refetch()
        setSnack({ open: true, message: '設定を更新しました', severity: 'success' })
      },
      onError: () => setSnack({ open: true, message: '設定の更新に失敗しました', severity: 'error' }),
    }
  )

  const { execute: updateProduct, loading: savingProduct } = useAsync(
    async () => {
      if (!stock) return
      await stockApi.updateProduct(gid!, stock.product.id, {
        name: editProductName,
        description: editProductDescription,
      }, editProductImage || undefined)
    },
    {
      onSuccess: () => {
        setEditingProduct(false)
        refetch()
        setSnack({ open: true, message: '商品を更新しました', severity: 'success' })
      },
      onError: () => setSnack({ open: true, message: '商品の更新に失敗しました', severity: 'error' }),
    }
  )

  const { execute: deleteHistoryItem } = useAsync(
    async (historyId: string) => {
      await stockApi.deleteHistory(gid!, lid!, sid!, historyId)
    },
    {
      onSuccess: () => {
        refetchHistory()
        setDeleteConfirmOpen(false)
        setHistoryToDelete(null)
        setSnack({ open: true, message: '履歴を削除しました', severity: 'success' })
      },
      onError: () => setSnack({ open: true, message: '履歴の削除に失敗しました', severity: 'error' }),
    }
  )

  const handleDeleteClick = (historyId: string) => {
    setHistoryToDelete(historyId)
    setDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (historyToDelete) {
      deleteHistoryItem(historyToDelete)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false)
    setHistoryToDelete(null)
  }

  const startEditSettings = () => {
    // user_tags が JSON 文字列だった場合に配列に変換
    let current: string[] = []
    if (stock?.user_tags) {
      current = typeof stock.user_tags === 'string' ? JSON.parse(stock.user_tags || '[]') : stock.user_tags
    }
    setPendingTags(current)
    setPendingThreshold(stock?.low_stock_threshold || 0)
    setEditingSettings(true)
  }

  const startEditProduct = () => {
    if (!stock) return
    setEditProductName(stock.product.name)
    setEditProductDescription(stock.product.description || '')
    setEditProductImage(null)
    setEditImagePreview(getImageUrl(stock.user_uploaded_image_url || stock.product.image_url))
    setEditImageError(false)
    setEditingProduct(true)
  }

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0]
      setEditProductImage(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setEditImagePreview(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveProduct = async () => {
    if (!editProductName.trim()) {
      setSnack({ open: true, message: '商品名は必須です', severity: 'error' })
      return
    }
    await updateProduct()
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !pendingTags.includes(t)) {
      setPendingTags((prev) => [...prev, t])
    }
    setTagInput('')
  }

  const removeTag = (tag: string) => {
    setPendingTags((prev) => prev.filter((t) => t !== tag))
  }

  if (loading) return <Loading />

  return (
    <Layout>
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} onClose={() => setSnack((s) => ({ ...s, open: false }))} variant="filled">
          {snack.message}
        </Alert>
      </Snackbar>
      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        <MuiButton
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/groups/${gid}/locations/${stock?.storage_location_id}/stocks`)}
          sx={{ mb: 2 }}
        >
          保管場所に戻る
        </MuiButton>

        {stock && (
          <>
            <Paper sx={{ p: 4, mb: 3 }}>
              <Box sx={{ display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' } }}>
                {(stock.user_uploaded_image_url || stock.product.image_url) && !imgError ? (
                  <Box
                    component="img"
                    src={getImageUrl(stock.user_uploaded_image_url || stock.product.image_url) || ''}
                    alt={stock.product.name}
                    onError={() => setImgError(true)}
                    sx={{ width: { xs: '100%', md: 200 }, height: { xs: 200, md: 200 }, objectFit: 'cover', borderRadius: 3, flexShrink: 0 }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: { xs: '100%', md: 200 }, height: 200, borderRadius: 3, flexShrink: 0,
                      bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                    aria-label="画像なし"
                  >
                    <ImageNotSupportedIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
                  </Box>
                )}
                <Box sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="h5" fontWeight={700}>
                      {stock.product.name}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={startEditProduct}
                      sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Typography color="text.secondary" sx={{ mb: 2 }}>
                    {stock.product.description}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Typography variant="h6" fontWeight={600} sx={{ m: 0 }}>
                      現在の在庫数: {stock.quantity}
                    </Typography>
                    {stock.quantity <= (stock.low_stock_threshold > 0 ? stock.low_stock_threshold : 1) && (
                      <Chip
                        icon={<WarningAmberIcon sx={{ fontSize: '16px !important' }} />}
                        label={stock.quantity <= 0 ? "在庫切れ" : "残りわずか"}
                        size="small"
                        sx={{
                          bgcolor: stock.quantity <= 0 ? '#ffebee' : '#fff3e0',
                          color: stock.quantity <= 0 ? '#ef5350' : '#ff9800',
                          border: 'none',
                          fontWeight: 'bold',
                        }}
                      />
                    )}
                  </Box>
                  {Array.isArray(stock.user_tags) && stock.user_tags.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                      {stock.user_tags.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" variant="outlined" />
                      ))}
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                    <MuiButton
                      size="small"
                      startIcon={<LocalOfferIcon />}
                      onClick={startEditSettings}
                    >
                      在庫設定を編集
                    </MuiButton>
                    <MuiButton
                      size="small"
                      variant="contained"
                      startIcon={<ShoppingCartIcon />}
                      onClick={() => setTransactionModalOpen(true)}
                    >
                      在庫を調整
                    </MuiButton>
                  </Box>
                </Box>
              </Box>
            </Paper>

            {editingSettings && (
              <Dialog open={editingSettings} onClose={() => setEditingSettings(false)} maxWidth="sm" fullWidth>
                <DialogTitle>在庫設定</DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1, mt: 1 }}>警告の閾値 (残りわずか)</Typography>
                  <TextField
                    size="small"
                    type="number"
                    value={pendingThreshold}
                    onChange={(e) => setPendingThreshold(parseInt(e.target.value) || 0)}
                    sx={{ mb: 3 }}
                    fullWidth
                    helperText="この数以下になると「残りわずか」と警告されます（0の場合は1以下で警告）"
                  />

                  <Typography variant="subtitle2" sx={{ mb: 1 }}>タグ</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    {pendingTags.map((tag) => (
                      <Chip key={tag} label={tag} onDelete={() => removeTag(tag)} size="small" />
                    ))}
                    {pendingTags.length === 0 && (
                      <Typography variant="body2" color="text.secondary">タグなし</Typography>
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                    <TextField
                      size="small"
                      label="タグを追加"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                      sx={{ flex: 1, minWidth: 0 }}
                    />
                    <MuiButton variant="outlined" startIcon={<AddIcon />} onClick={addTag} sx={{ flexShrink: 0 }}>追加</MuiButton>
                  </Box>
                </DialogContent>
                <DialogActions>
                  <MuiButton variant="outlined" onClick={() => setEditingSettings(false)}>キャンセル</MuiButton>
                  <LoadingButton
                    variant="contained"
                    loading={savingSettings}
                    onClick={() => updateSettings()}
                  >
                    保存
                  </LoadingButton>
                </DialogActions>
              </Dialog>
            )}

            {editingProduct && (
              <Dialog open={editingProduct} onClose={() => { setEditingProduct(false); setEditImageError(false) }} maxWidth="sm" fullWidth>
                <DialogTitle>商品を編集</DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {editImagePreview && !editImageError ? (
                      <Box
                        component="img"
                        src={editImagePreview}
                        alt="preview"
                        onError={() => setEditImageError(true)}
                        sx={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 1 }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: '100%', height: 200, borderRadius: 1,
                          bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <ImageNotSupportedIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
                      </Box>
                    )}
                    <MuiButton
                      variant="outlined"
                      component="label"
                      fullWidth
                    >
                      画像を変更
                      <input
                        hidden
                        accept="image/*"
                        type="file"
                        onChange={handleEditImageChange}
                      />
                    </MuiButton>
                    <TextField
                      label="商品名"
                      value={editProductName}
                      onChange={(e) => setEditProductName(e.target.value)}
                      fullWidth
                      required
                    />
                    <TextField
                      label="説明"
                      value={editProductDescription}
                      onChange={(e) => setEditProductDescription(e.target.value)}
                      multiline
                      rows={3}
                      fullWidth
                    />
                  </Box>
                </DialogContent>
                <DialogActions>
                  <MuiButton variant="outlined" onClick={() => { setEditingProduct(false); setEditImageError(false) }}>キャンセル</MuiButton>
                  <LoadingButton
                    variant="contained"
                    loading={savingProduct}
                    onClick={handleSaveProduct}
                  >
                    保存
                  </LoadingButton>
                </DialogActions>
              </Dialog>
            )}

            <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
              履歴
            </Typography>
            {history && history.length > 0 ? (
              <Paper>
                {history.map((item, index) => (
                  <Box key={item.id}>
                    <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Chip
                            label={item.action === 'purchase' ? '購入' : '消費'}
                            color={item.action === 'purchase' ? 'primary' : 'default'}
                            size="small"
                          />
                          <Typography variant="body2" color="text.secondary">
                            {new Date(item.created_at).toLocaleDateString('ja-JP')}
                          </Typography>
                        </Box>
                        <Typography variant="body2">数量: {item.quantity}</Typography>
                        {item.price && (
                          <Typography variant="body2">価格: ¥{item.price.toLocaleString()}</Typography>
                        )}
                        {item.memo && (
                          <Typography variant="body2" color="text.secondary" fontStyle="italic">
                            {item.memo}
                          </Typography>
                        )}
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteClick(item.id)}
                        sx={{ ml: 2, opacity: 0.6, '&:hover': { opacity: 1, color: 'error.main' } }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                    {index < history.length - 1 && <Divider />}
                  </Box>
                ))}
              </Paper>
            ) : (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">履歴がありません</Typography>
              </Paper>
            )}
          </>
        )}
      </Box>

      <Dialog open={deleteConfirmOpen} onClose={handleDeleteCancel}>
        <DialogTitle>履歴を削除</DialogTitle>
        <DialogContent>
          <Typography>
            この履歴を削除してもよろしいですか？この操作は元に戻せません。
          </Typography>
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={handleDeleteCancel}>キャンセル</MuiButton>
          <MuiButton onClick={handleDeleteConfirm} color="error" variant="contained">
            削除
          </MuiButton>
        </DialogActions>
      </Dialog>

      <StockTransactionModal
        open={transactionModalOpen}
        groupId={gid!}
        locationId={stock?.storage_location_id || ''}
        stockId={sid!}
        currentStock={stock?.quantity || 0}
        onClose={() => setTransactionModalOpen(false)}
        onSuccess={() => {
          refetch()
          refetchHistory()
          setSnack({ open: true, message: '在庫を記録しました', severity: 'success' })
        }}
      />
    </Layout>
  )
}
