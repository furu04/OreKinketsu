import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MuiButton from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import LoadingButton from '@mui/lab/LoadingButton'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { useFetch, useAsync } from '@/hooks'
import { expenseApi } from '@/api'
import type { Category } from '@/types'

export function CategoryPage() {
  const { gid } = useParams<{ gid: string }>()
  const navigate = useNavigate()

  const { data: categories, loading, refetch } = useFetch(
    () => expenseApi.getCategories(gid!),
    [gid]
  )

  const [newName, setNewName] = useState('')
  const [editTarget, setEditTarget] = useState<Category | null>(null)
  const [editName, setEditName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [snack, setSnack] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' })

  const { execute: create, loading: creating } = useAsync(expenseApi.createCategory, {
    onSuccess: () => {
      setNewName('')
      refetch()
      setSnack({ open: true, message: 'カテゴリを追加しました', severity: 'success' })
    },
    onError: () => setSnack({ open: true, message: 'カテゴリの追加に失敗しました', severity: 'error' }),
  })

  const { execute: update, loading: updating } = useAsync(expenseApi.updateCategory, {
    onSuccess: () => {
      setEditTarget(null)
      refetch()
      setSnack({ open: true, message: 'カテゴリを更新しました', severity: 'success' })
    },
    onError: () => setSnack({ open: true, message: 'カテゴリの更新に失敗しました', severity: 'error' }),
  })

  const { execute: remove, loading: deleting } = useAsync(expenseApi.deleteCategory, {
    onSuccess: () => {
      setDeleteTarget(null)
      refetch()
      setSnack({ open: true, message: 'カテゴリを削除しました', severity: 'success' })
    },
    onError: () => setSnack({ open: true, message: 'カテゴリの削除に失敗しました', severity: 'error' }),
  })

  if (loading) return <Loading />

  const userCategories = (categories ?? []).filter((c) => c.group_id !== null)
  const systemCategories = (categories ?? []).filter((c) => c.group_id === null)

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

      <Box sx={{ maxWidth: 700, mx: 'auto' }}>
        <MuiButton startIcon={<ArrowBackIcon />} onClick={() => navigate(`/groups/${gid}/expenses`)} sx={{ mb: 2 }}>
          家計簿に戻る
        </MuiButton>

        <Typography variant="h4" fontWeight={700} sx={{ mb: 4 }}>
          カテゴリ管理
        </Typography>

        {/* 追加フォーム */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            カテゴリを追加
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="カテゴリ名"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              fullWidth
              placeholder="例: 食料品"
            />
            <LoadingButton
              variant="contained"
              startIcon={<AddIcon />}
              loading={creating}
              disabled={!newName.trim()}
              onClick={() => create(gid!, { name: newName.trim() })}
              sx={{ flexShrink: 0, color: 'white' }}
            >
              追加
            </LoadingButton>
          </Box>
        </Paper>

        {/* グループのカテゴリ */}
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          グループのカテゴリ
        </Typography>
        {userCategories.length > 0 ? (
          <Paper sx={{ mb: 4 }}>
            {userCategories.map((cat, i) => (
              <Box key={cat.id}>
                <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography>{cat.name}</Typography>
                  <Box>
                    <IconButton
                      size="small"
                      onClick={() => { setEditTarget(cat); setEditName(cat.name) }}
                      aria-label="編集"
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label="削除"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
                {i < userCategories.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>
        ) : (
          <Paper sx={{ p: 3, mb: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">カテゴリがまだありません</Typography>
          </Paper>
        )}

        {/* システム共通カテゴリ */}
        {systemCategories.length > 0 && (
          <>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              システム共通カテゴリ
            </Typography>
            <Paper>
              {systemCategories.map((cat, i) => (
                <Box key={cat.id}>
                  <Box sx={{ px: 3, py: 2 }}>
                    <Typography>{cat.name}</Typography>
                  </Box>
                  {i < systemCategories.length - 1 && <Divider />}
                </Box>
              ))}
            </Paper>
          </>
        )}
      </Box>

      {/* 編集ダイアログ */}
      <Dialog open={!!editTarget} onClose={() => setEditTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>カテゴリを編集</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="カテゴリ名"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            fullWidth
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setEditTarget(null)}>キャンセル</MuiButton>
          <LoadingButton
            variant="contained"
            loading={updating}
            disabled={!editName.trim()}
            onClick={() => update(gid!, editTarget!.id, { name: editName.trim() })}
          >
            保存
          </LoadingButton>
        </DialogActions>
      </Dialog>

      {/* 削除確認ダイアログ */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>カテゴリを削除</DialogTitle>
        <DialogContent>
          <Typography>「{deleteTarget?.name}」を削除しますか？この操作は取り消せません。</Typography>
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setDeleteTarget(null)}>キャンセル</MuiButton>
          <LoadingButton
            variant="contained"
            color="error"
            loading={deleting}
            onClick={() => remove(gid!, deleteTarget!.id)}
          >
            削除
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </Layout>
  )
}
