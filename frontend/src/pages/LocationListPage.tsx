import { useState } from 'react'
import { Box, Typography, Paper, Grid, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material'
import { useParams, useNavigate } from 'react-router-dom'
import AddIcon from '@mui/icons-material/Add'
import PlaceIcon from '@mui/icons-material/Place'
import MuiButton from '@mui/material/Button'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { AddStockManualModal } from '@/components/modals'
import { useFetch } from '@/hooks'
import { locationApi } from '@/api'

export function LocationListPage() {
  const { gid } = useParams<{ gid: string }>()
  const navigate = useNavigate()
  const { data: locations, loading, refetch } = useFetch(
    () => locationApi.getLocations(gid!),
    [gid]
  )

  // 新規作成ダイアログ
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)

  const handleCreate = async () => {
    if (!name.trim()) return
    setCreating(true)
    await locationApi.createLocation(gid!, name.trim(), description.trim())
    setCreating(false)
    setOpen(false)
    setName('')
    setDescription('')
    refetch()
  }

  // 在庫追加モーダル管理
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null)
  const [manualModalOpen, setManualModalOpen] = useState(false)

  const handleOpenManualModal = (locationId: string) => {
    setSelectedLocationId(locationId)
    setManualModalOpen(true)
  }

  const handleCloseManualModal = () => {
    setManualModalOpen(false)
    setSelectedLocationId(null)
  }

  if (loading) return <Loading />

  return (
    <Layout>
      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" fontWeight={800}>
            保管場所一覧
          </Typography>
          <MuiButton variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            新規作成
          </MuiButton>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {!locations || locations.length === 0 ? (
            <Paper sx={{ p: 6, textAlign: 'center' }}>
              <PlaceIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" gutterBottom color="text.secondary">
                保管場所がまだありません
              </Typography>
              <Typography variant="body2" color="text.secondary">
                保管場所を作成して在庫を管理しましょう
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {locations.map((location) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={location.id}>
                  <Paper
                    sx={{
                      p: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                      overflow: 'hidden',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 4,
                      },
                    }}
                  >
                    {/* カラーバナー */}
                    <Box sx={{ height: 6, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }} />
                    <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5, cursor: 'pointer' }}
                        onClick={() => navigate(`/groups/${gid}/locations/${location.id}/stocks`)}
                      >
                        <PlaceIcon color="primary" sx={{ fontSize: 24 }} />
                        <Typography variant="h6" fontWeight={700} noWrap>
                          {location.name}
                        </Typography>
                      </Box>
                      {location.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {location.description}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', gap: 1, mt: 'auto', pt: 1 }}>
                        <MuiButton
                          variant="outlined"
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={() => handleOpenManualModal(location.id)}
                          fullWidth
                        >
                          手動追加
                        </MuiButton>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>保管場所を新規作成</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            label="名前"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            fullWidth
          />
          <TextField
            label="説明（任意）"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>キャンセル</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!name.trim() || creating}>
            作成
          </Button>
        </DialogActions>
      </Dialog>

      {selectedLocationId && (
        <AddStockManualModal
          open={manualModalOpen}
          groupId={gid!}
          locationId={selectedLocationId}
          onClose={handleCloseManualModal}
          onSuccess={() => {
            handleCloseManualModal()
            refetch()
          }}
        />
      )}
    </Layout>
  )
}
