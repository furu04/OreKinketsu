import { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'
import MuiButton from '@mui/material/Button'
import LoadingButton from '@mui/lab/LoadingButton'
import Box from '@mui/material/Box'

import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import { useAsync } from '@/hooks'
import { stockApi } from '@/api'

interface AddStockManualModalProps {
  open: boolean
  groupId: string
  locationId: string
  onClose: () => void
  onSuccess: () => void
}

export function AddStockManualModal({ open, groupId, locationId, onClose, onSuccess }: AddStockManualModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [price, setPrice] = useState('')
  const [lowStockThreshold, setLowStockThreshold] = useState('0')
  const [image, setImage] = useState<File | null>(null)

  const { execute: createStock, loading, error } = useAsync(
    async () => {
      if (!groupId || !locationId) {
        throw new Error('グループIDまたは保管場所IDが指定されていません')
      }

      const product = await stockApi.createProduct(groupId, {
        name,
        description,
        image: image || undefined,
      })

      const stock = await stockApi.addStock(groupId, locationId, product.id)

      const qty = parseInt(quantity, 10) || 1
      const priceVal = price ? parseFloat(price) : 0
      await stockApi.purchaseStock(groupId, stock.storage_location_id, stock.id, { quantity: qty, price: priceVal })

      const thresholdVal = parseInt(lowStockThreshold, 10) || 0
      if (thresholdVal > 0) {
        await stockApi.updateStock(groupId, stock.storage_location_id, stock.id, undefined, thresholdVal)
      }

      return stock
    },
    {
      onSuccess: () => {
        resetForm()
        onSuccess()
        onClose()
      },
    }
  )

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (file.size > 5 * 1024 * 1024) {
        alert('ファイルサイズが大きすぎます (上限 5MB)')
        return
      }
      setImage(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await createStock()
  }

  const handleClose = () => {
    if (!loading) {
      resetForm()
      onClose()
    }
  }

  const resetForm = () => {
    setName('')
    setDescription('')
    setQuantity('1')
    setPrice('')
    setLowStockThreshold('0')
    setImage(null)
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2 }}>手動で在庫追加</DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <TextField
            label="商品名"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例：りんご"
            required
            fullWidth
            disabled={loading}
            autoFocus
          />
          <TextField
            label="説明"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={2}
            placeholder="商品の説明（オプション）"
            disabled={loading}
          />
          <TextField
            label="個数"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            inputProps={{ min: 1 }}
            fullWidth
            disabled={loading}
          />
          <TextField
            label="価格（オプション）"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputProps={{ min: 0, step: '0.01' }}
            fullWidth
            disabled={loading}
          />
          <TextField
            label="警告の閾値 (残りわずか)"
            type="number"
            value={lowStockThreshold}
            onChange={(e) => setLowStockThreshold(e.target.value)}
            inputProps={{ min: 0 }}
            fullWidth
            disabled={loading}
            helperText="この数以下になると「残りわずか」と警告されます（0の場合は閾値1として動作）"
          />
          <Box>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              disabled={loading}
              style={{ display: 'none' }}
              id="image-upload"
            />
            <label htmlFor="image-upload" style={{ display: 'block' }}>
              <MuiButton
                component="span"
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                fullWidth
                disabled={loading}
              >
                {image ? `画像選択: ${image.name}` : '画像を選択'}
              </MuiButton>
            </label>
          </Box>
          {error && <Alert severity="error">{error.message}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2, gap: 1 }}>
        <MuiButton onClick={handleClose} disabled={loading}>
          キャンセル
        </MuiButton>
        <LoadingButton 
          onClick={handleSubmit} 
          variant="contained" 
          loading={loading} 
          disabled={!name.trim()} 
          sx={{ 
            color: '#ffffff !important',
            '&.Mui-disabled': {
              color: '#ffffff !important'
            }
          }}
        >
          追加
        </LoadingButton>
      </DialogActions>
    </Dialog>
  )
}
