import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MuiButton from '@mui/material/Button'
import EditIcon from '@mui/icons-material/Edit'
import { Layout } from '@/components/layout'
import { AddStockManualModal } from '@/components/modals/AddStockManualModal'

export function AddStockPage() {
  const { gid, lid } = useParams<{ gid: string; lid: string }>()
  const [manualModalOpen, setManualModalOpen] = useState(false)

  if (!gid || !lid) {
    return (
      <Layout>
        <Box sx={{ maxWidth: 1000, mx: 'auto', textAlign: 'center', py: 8 }}>
          <Typography variant="h5" color="error">
            グループIDまたは保管場所IDが指定されていません
          </Typography>
        </Box>
      </Layout>
    )
  }

  return (
    <Layout>
      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" fontWeight={700}>
            在庫追加
          </Typography>
          <MuiButton variant="outlined" component={RouterLink} to={`/groups/${gid}/locations/${lid}/stocks`}>
            キャンセル
          </MuiButton>
        </Box>

        <Box
          sx={{
            p: 3,
            border: '2px solid',
            borderColor: 'info.main',
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            cursor: 'pointer',
            transition: 'all 0.2s',
            '&:hover': {
              backgroundColor: 'action.hover',
            },
          }}
          onClick={() => setManualModalOpen(true)}
        >
          <EditIcon sx={{ fontSize: 64, color: 'info.main' }} />
          <Typography variant="h6" fontWeight={600}>
            手動で追加
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            商品名や説明を入力して手動で在庫を追加します
          </Typography>
          <MuiButton variant="contained" startIcon={<EditIcon />} color="info">
            手動追加
          </MuiButton>
        </Box>
      </Box>

      <AddStockManualModal
        open={manualModalOpen}
        groupId={gid}
        locationId={lid}
        onClose={() => setManualModalOpen(false)}
        onSuccess={() => window.location.href = `/groups/${gid}/locations/${lid}/stocks`}
      />
    </Layout>
  )
}
