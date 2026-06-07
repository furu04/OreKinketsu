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
import { useAsync } from '@/hooks'
import { locationApi } from '@/api'

interface LocationAddModalProps {
  open: boolean
  groupId: string
  onClose: () => void
  onSuccess: () => void
}

export function LocationAddModal({ open, groupId, onClose, onSuccess }: LocationAddModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const { execute, loading, error } = useAsync(
    (name: string, description: string) => locationApi.createLocation(groupId, name, description),
    {
      onSuccess: () => {
        setName('')
        setDescription('')
        onSuccess()
        onClose()
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await execute(name, description)
  }

  const handleClose = () => {
    if (!loading) {
      setName('')
      setDescription('')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2 }}>保管場所を追加</DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <TextField
            label="保管場所名"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            rows={3}
            placeholder="保管場所の説明を入力（オプション）"
            disabled={loading}
          />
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
        >
          追加
        </LoadingButton>
      </DialogActions>
    </Dialog>
  )
}
