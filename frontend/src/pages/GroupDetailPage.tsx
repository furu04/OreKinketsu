import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MuiButton from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Chip from '@mui/material/Chip'
import Snackbar from '@mui/material/Snackbar'
import Tooltip from '@mui/material/Tooltip'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import RefreshIcon from '@mui/icons-material/Refresh'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import PlaceIcon from '@mui/icons-material/Place'
import AssignmentIcon from '@mui/icons-material/Assignment'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { RequestApprovalModal } from '@/components/modals'
import { useFetch, useAsync } from '@/hooks'
import { groupApi, locationApi } from '@/api'
import { useAuth } from '@/contexts'
import { LocationAddModal } from '@/components/modals/LocationAddModal'

export function GroupDetailPage() {
  const { gid } = useParams<{ gid: string }>()
  const { user } = useAuth()
  const [copySnack, setCopySnack] = useState(false)
  const [addLocationOpen, setAddLocationOpen] = useState(false)
  const [requestApprovalModalOpen, setRequestApprovalModalOpen] = useState(false)

  const { data: group, loading: groupLoading, refetch: refetchGroup } = useFetch(
    () => groupApi.getGroup(gid!),
    [gid]
  )

  const { data: locations, loading: locationsLoading, refetch: refetchLocations } = useFetch(
    () => locationApi.getLocations(gid!),
    [gid]
  )

  const { execute: regenerate, loading: regenerating } = useAsync(groupApi.regenerateInviteCode, {
    onSuccess: () => refetchGroup(),
  })

  const isOwner = group?.owner_id === user?.id

  const { data: pendingRequests, refetch: refetchPending } = useFetch(
    () => isOwner ? groupApi.getPendingRequests(gid!) : Promise.resolve([]),
    [gid, isOwner]
  )
  const pendingCount = pendingRequests?.filter((r) => r.status === 'pending').length ?? 0

  const copyInviteCode = () => {
    if (group?.invite_code) {
      navigator.clipboard.writeText(group.invite_code)
      setCopySnack(true)
    }
  }

  if (groupLoading || locationsLoading) return <Loading />

  return (
    <Layout>
      <Snackbar
        open={copySnack}
        autoHideDuration={2000}
        onClose={() => setCopySnack(false)}
        message="招待コードをコピーしました"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />

      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h4" fontWeight={800}>
              {group?.name}
            </Typography>
            <MuiButton variant="outlined" startIcon={<EditIcon />} component={RouterLink} to={`/groups/${gid}/manage`}>
              管理
            </MuiButton>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <MuiButton variant="outlined" startIcon={<ReceiptLongIcon />} component={RouterLink} to={`/groups/${gid}/expenses`}>
              家計簿
            </MuiButton>
            {isOwner && (
              <MuiButton
                variant="contained"
                startIcon={<AssignmentIcon />}
                onClick={() => setRequestApprovalModalOpen(true)}
                color={pendingCount > 0 ? 'warning' : 'primary'}
              >
                メンバー申請{pendingCount > 0 ? `（${pendingCount}件）` : ''}
              </MuiButton>
            )}

          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 4 }}>
          <Chip
            label={`招待コード: ${group?.invite_code}`}
            variant="outlined"
            onClick={copyInviteCode}
            icon={<ContentCopyIcon sx={{ fontSize: '14px !important' }} />}
            sx={{ cursor: 'pointer' }}
          />
          {isOwner && (
            <Tooltip title="招待コードを再生成">
              <MuiButton
                size="small"
                startIcon={<RefreshIcon />}
                onClick={() => regenerate(gid!)}
                disabled={regenerating}
              >
                再生成
              </MuiButton>
            </Tooltip>
          )}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h5" fontWeight={600}>
            保管場所
          </Typography>
          <MuiButton variant="contained" startIcon={<AddIcon />} onClick={() => setAddLocationOpen(true)}>
            保管場所を追加
          </MuiButton>
        </Box>
        {locations && locations.length > 0 ? (
          <Grid container spacing={2}>
            {locations.map((location) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={location.id}>
                <Paper
                  component={RouterLink}
                  to={`/groups/${gid}/locations/${location.id}/stocks`}
                  sx={{
                    p: 0,
                    textDecoration: 'none',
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                      <PlaceIcon color="primary" sx={{ fontSize: 24 }} />
                      <Typography variant="h6" fontWeight={700} color="text.primary" noWrap>
                        {location.name}
                      </Typography>
                    </Box>
                    {location.description && (
                      <Typography variant="body2" color="text.secondary">
                        {location.description}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <PlaceIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" gutterBottom color="text.secondary">
              保管場所がまだありません
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              保管場所を作成して在庫を管理しましょう
            </Typography>
            <MuiButton variant="contained" startIcon={<AddIcon />} onClick={() => setAddLocationOpen(true)}>
              保管場所を追加
            </MuiButton>
          </Paper>
        )}
      </Box>
      <LocationAddModal
        open={addLocationOpen}
        groupId={gid!}
        onClose={() => setAddLocationOpen(false)}
        onSuccess={() => refetchLocations()}
      />
      <RequestApprovalModal
        open={requestApprovalModalOpen}
        groupId={gid!}
        onClose={() => setRequestApprovalModalOpen(false)}
        onSuccessApprove={() => refetchPending()}
        onSuccessReject={() => refetchPending()}
      />
    </Layout>
  )
}
