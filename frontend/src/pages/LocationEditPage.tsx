import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MuiButton from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Paper from '@mui/material/Paper'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Alert from '@mui/material/Alert'
import LoadingButton from '@mui/lab/LoadingButton'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import SaveIcon from '@mui/icons-material/Save'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { useFetch, useAsync } from '@/hooks'
import { locationApi } from '@/api'

export function LocationEditPage() {
  const { gid, lid } = useParams<{ gid: string; lid: string }>()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { data: location, loading: locationLoading } = useFetch(
    () => locationApi.getLocation(gid!, lid!),
    [gid, lid]
  )

  const { execute: updateLocation, loading: updating } = useAsync(
    (name: string, description: string) => locationApi.updateLocation(gid!, lid!, name, description),
    {
      onSuccess: () => {
        navigate(`/groups/${gid}/locations/${lid}/stocks`)
      },
      onError: (err: Error) => {
        setError(err.message || '更新に失敗しました')
      },
    }
  )

  const { execute: deleteLocation, loading: deleting } = useAsync(
    () => locationApi.deleteLocation(gid!, lid!),
    {
      onSuccess: () => {
        navigate(`/groups/${gid}`)
      },
      onError: (err: Error) => {
        setDeleteError(err.message || '削除に失敗しました')
      },
    }
  )

  if (locationLoading) return <Loading />

  // フォームの初期値を設定
  if (name === '' && location) {
    setName(location.name)
    setDescription(location.description || '')
  }

  const handleSave = async () => {
    if (!name.trim()) {
      setError('保管場所名は必須です')
      return
    }
    await updateLocation(name, description)
  }

  const handleDelete = async () => {
    await deleteLocation()
  }

  return (
    <Layout>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <MuiButton startIcon={<ArrowBackIcon />} onClick={() => navigate(`/groups/${gid}/locations/${lid}/stocks`)} sx={{ mb: 2 }}>
          戻る
        </MuiButton>

        <Typography variant="h4" fontWeight={700} sx={{ mb: 4 }}>
          保管場所を編集
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Paper sx={{ p: 3, mb: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="保管場所名"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="説明"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder="保管場所の説明を入力（オプション）"
            />

            <Box sx={{ display: 'flex', gap: 2, pt: 2 }}>
              <LoadingButton
                variant="contained"
                onClick={handleSave}
                loading={updating}
                startIcon={<SaveIcon />}
                sx={{ flex: 1 }}
              >
                保存
              </LoadingButton>
              <MuiButton
                variant="outlined"
                startIcon={<DeleteIcon />}
                color="error"
                onClick={() => setDeleteDialogOpen(true)}
              >
                削除
              </MuiButton>
            </Box>
          </Box>
        </Paper>

        <Dialog
          open={deleteDialogOpen}
          onClose={() => {
            setDeleteDialogOpen(false)
            setDeleteError(null)
          }}
        >
          <DialogTitle>保管場所を削除しますか？</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              この保管場所を削除すると、含まれている在庫情報も全て削除されます。この操作は取り消せません。
            </Typography>
            {deleteError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {deleteError}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <MuiButton onClick={() => {
              setDeleteDialogOpen(false)
              setDeleteError(null)
            }} disabled={deleting}>キャンセル</MuiButton>
            <LoadingButton
              onClick={handleDelete}
              variant="contained"
              color="error"
              loading={deleting}
            >
              削除
            </LoadingButton>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  )
}
