import { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Alert from '@mui/material/Alert'
import MuiButton from '@mui/material/Button'
import LoadingButton from '@mui/lab/LoadingButton'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import DeleteIcon from '@mui/icons-material/Delete'
import { useAsync } from '@/hooks'
import { stockApi } from '@/api'

interface StockTransactionModalProps {
  open: boolean
  groupId: string
  locationId: string
  stockId: string
  currentStock: number
  onClose: () => void
  onSuccess: () => void
}

type TransactionType = 'purchase' | 'consume' | 'delete'

export function StockTransactionModal({
  open,
  groupId,
  locationId,
  stockId,
  currentStock,
  onClose,
  onSuccess,
}: StockTransactionModalProps) {
  const [transactionType, setTransactionType] = useState<TransactionType>('purchase')
  const [quantity, setQuantity] = useState('1')
  const [price, setPrice] = useState('')
  const [memo, setMemo] = useState('')
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const { execute: purchase, loading: purchasing } = useAsync(
    (qty: number, priceVal?: number) => stockApi.purchaseStock(groupId, locationId, stockId, { quantity: qty, price: priceVal, memo: memo || undefined }),
    {
      onSuccess: () => {
        resetForm()
        onSuccess()
        onClose()
      },
    }
  )

  const { execute: consume, loading: consuming } = useAsync(
    (qty: number) => stockApi.consumeStock(groupId, locationId, stockId, { quantity: qty, memo: memo || undefined }),
    {
      onSuccess: () => {
        resetForm()
        onSuccess()
        onClose()
      },
    }
  )

  const { execute: deleteStock, loading: deleting } = useAsync(
    () => stockApi.deleteStock(groupId, locationId, stockId),
    {
      onSuccess: () => {
        setDeleteConfirmOpen(false)
        resetForm()
        onSuccess()
        onClose()
      },
      onError: (error: Error) => {
        console.error('Stock deletion failed:', error)
      },
    }
  )

  const handleSubmit = async () => {
    const qty = parseInt(quantity, 10) || 0
    
    // 数量チェック（1以上であることを確認）
    if (qty < 1 && transactionType !== 'delete') {
      return
    }
    
    // 消費・削除時は在庫数を超えないようチェック（削除は任意の在庫で可能）
    if (qty > currentStock && transactionType === 'consume') {
      return
    }

    if (transactionType === 'purchase') {
      const priceVal = price ? parseFloat(price) : undefined
      // 価格がマイナスでないかチェック
      if (priceVal !== undefined && priceVal < 0) {
        return
      }
      await purchase(qty, priceVal)
    } else if (transactionType === 'consume') {
      await consume(qty)
    } else if (transactionType === 'delete') {
      setDeleteConfirmOpen(true)
    }
  }

  const handleConfirmDelete = async () => {
    // 在庫を完全に削除（onSuccessで自動的にダイアログが閉じられる）
    try {
      setDeleteError(null)
      await deleteStock()
    } catch (error) {
      const message = error instanceof Error ? error.message : '在庫の削除に失敗しました'
      setDeleteError(message)
      console.error('Stock deletion error:', error)
    }
  }

  const handleClose = () => {
    if (!isPending) {
      resetForm()
      onClose()
    }
  }

  const resetForm = () => {
    setTransactionType('purchase')
    setQuantity('1')
    setPrice('')
    setMemo('')
  }

  const isPending = purchasing || consuming || deleting

  const increaseQuantity = () => setQuantity(String(Math.min(parseInt(quantity, 10) + 1, 9999)))
  const decreaseQuantity = () => setQuantity(String(Math.max(parseInt(quantity, 10) - 1, 1)))

  const fixedPrice = price ? Math.max(parseFloat(price), 0) : 0
  const unitPrice = fixedPrice / parseInt(quantity, 10)

  return (
    <>
      <Dialog open={open && !deleteConfirmOpen} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ m: 0, p: 2 }}>在庫を調整</DialogTitle>
        <DialogContent sx={{ pt: 0 }}>
          <Tabs value={transactionType} onChange={(_, val) => setTransactionType(val as TransactionType)} sx={{ mb: 3, mt: 2 }}>
            <Tab label="購入" value="purchase" />
            <Tab label="消費" value="consume" />
            <Tab label="削除" value="delete" />
          </Tabs>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* 個数入力 - 削除時は非表示 */}
            {transactionType !== 'delete' && (
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  個数 (現在: {currentStock})
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <IconButton size="small" onClick={decreaseQuantity} disabled={isPending}>
                    <RemoveIcon />
                  </IconButton>
                  <TextField
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    inputProps={{ min: 1, max: 9999 }}
                    disabled={isPending}
                    sx={{ maxWidth: 100 }}
                    size="small"
                  />
                  <IconButton size="small" onClick={increaseQuantity} disabled={isPending}>
                    <AddIcon />
                  </IconButton>
                </Box>
              </Box>
            )}

            {/* 購入の場合のみ価格入力 */}
            {transactionType === 'purchase' && (
              <TextField
                label="価格（オプション）"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                inputProps={{ min: 0, step: '0.01' }}
                disabled={isPending}
                InputProps={{
                  startAdornment: <InputAdornment position="start">¥</InputAdornment>,
                }}
              />
            )}

            {/* 個数と価格から単価を表示 */}
            {transactionType === 'purchase' && price && (
              <Box sx={{ p: 1.5, backgroundColor: 'action.hover', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  単価: ¥{unitPrice.toFixed(2)}
                </Typography>
              </Box>
            )}

            {/* メモ入力 */}
            <TextField
              label="メモ（オプション）"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              multiline
              rows={2}
              fullWidth
              disabled={isPending}
            />

            {/* 削除の場合の警告 */}
            {transactionType === 'delete' && (
              <Alert severity="warning">この在庫を削除します。この操作は取り消せません。</Alert>
            )}

            {/* 消費の場合に現在数より多い場合の警告 */}
            {transactionType === 'consume' && parseInt(quantity, 10) > currentStock && (
              <Alert severity="error">現在の在庫数({currentStock})より多い個数は入力できません</Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <MuiButton onClick={handleClose} disabled={isPending}>
            キャンセル
          </MuiButton>
          <LoadingButton
            onClick={handleSubmit}
            variant="contained"
            loading={isPending}
            disabled={transactionType === 'delete' ? false : parseInt(quantity, 10) < 1}
            color={transactionType === 'delete' ? 'error' : 'primary'}
            startIcon={transactionType === 'delete' ? <DeleteIcon /> : undefined}
          >
            {transactionType === 'purchase'
              ? '購入を記録'
              : transactionType === 'consume'
                ? '消費を記録'
                : '削除'}
          </LoadingButton>
        </DialogActions>
      </Dialog>

      {/* 削除確認ダイアログ */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>在庫を削除しますか？</DialogTitle>
        <DialogContent>
          <Typography>この在庫を削除するとその履歴も全て削除されます。この操作は取り消せません。</Typography>
          {deleteError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setDeleteConfirmOpen(false)} disabled={deleting}>キャンセル</MuiButton>
          <LoadingButton onClick={handleConfirmDelete} variant="contained" color="error" loading={deleting}>
            削除
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </>
  )
}
