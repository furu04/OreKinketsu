import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import MuiButton from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import LoadingButton from '@mui/lab/LoadingButton'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import PersonRemoveIcon from '@mui/icons-material/PersonRemove'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { useFetch, useAsync } from '@/hooks'
import { groupApi } from '@/api'
import { useAuth } from '@/contexts'
import type { GroupMember } from '@/types'

export function MembersPage() {
  const { gid } = useParams<{ gid: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const { data: group } = useFetch(() => groupApi.getGroup(gid!), [gid])

  const { data: members, loading, refetch } = useFetch(
    () => groupApi.getMembers(gid!),
    [gid]
  )

  const isOwner = group?.owner_id === user?.id

  const { data: requests, refetch: refetchRequests } = useFetch(
    () => isOwner ? groupApi.getPendingRequests(gid!) : Promise.resolve([]),
    [gid, isOwner]
  )

  const [snack, setSnack] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' })
  const [removeTarget, setRemoveTarget] = useState<GroupMember | null>(null)

  const { execute: approve } = useAsync(groupApi.approveRequest, {
    onSuccess: () => {
      refetch()
      refetchRequests()
      setSnack({ open: true, message: '参加申請を承認しました', severity: 'success' })
    },
    onError: () => setSnack({ open: true, message: '承認に失敗しました', severity: 'error' }),
  })

  const { execute: reject } = useAsync(groupApi.rejectRequest, {
    onSuccess: () => {
      refetchRequests()
      setSnack({ open: true, message: '参加申請を拒否しました', severity: 'success' })
    },
    onError: () => setSnack({ open: true, message: '拒否に失敗しました', severity: 'error' }),
  })

  const { execute: remove, loading: removing } = useAsync(groupApi.removeMember, {
    onSuccess: () => {
      refetch()
      setRemoveTarget(null)
      setSnack({ open: true, message: 'メンバーを除外しました', severity: 'success' })
    },
    onError: () => setSnack({ open: true, message: 'メンバーの除外に失敗しました', severity: 'error' }),
  })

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
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        <MuiButton
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/groups/${gid}`)}
          sx={{ mb: 2 }}
        >
          グループに戻る
        </MuiButton>

        <Typography variant="h4" fontWeight={700} sx={{ mb: 4 }}>
          メンバー管理
        </Typography>

        {isOwner && requests && requests.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
              参加申請
            </Typography>
            <Paper>
              {requests.map((request, index) => (
                <Box key={request.user_id}>
                  <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                      <Typography fontWeight={600}>{request.user?.display_name ?? request.user_id}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(request.requested_at).toLocaleDateString('ja-JP')}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <MuiButton
                        variant="contained"
                        color="success"
                        size="small"
                        startIcon={<CheckCircleIcon />}
                        onClick={() => approve(gid!, request.user_id)}
                      >
                        承認
                      </MuiButton>
                      <MuiButton
                        variant="contained"
                        color="error"
                        size="small"
                        startIcon={<CancelIcon />}
                        onClick={() => reject(gid!, request.user_id)}
                      >
                        拒否
                      </MuiButton>
                    </Box>
                  </Box>
                  {index < requests.length - 1 && <Divider />}
                </Box>
              ))}
            </Paper>
          </Box>
        )}

        <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
          メンバー一覧
        </Typography>
        {members && members.length > 0 ? (
          <Paper>
            {members.map((member, index) => (
              <Box key={member.user_id}>
                <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography fontWeight={600}>
                        {member.user?.display_name ?? member.user_id}
                      </Typography>
                      {member.role === 'owner' && <Chip label="オーナー" color="primary" size="small" />}
                    </Box>
                  </Box>
                  {isOwner && member.role !== 'owner' && (
                    <MuiButton
                      variant="outlined"
                      color="error"
                      size="small"
                      startIcon={<PersonRemoveIcon />}
                      onClick={() => setRemoveTarget(member)}
                      aria-label="メンバーを除外"
                    >
                      除外
                    </MuiButton>
                  )}
                </Box>
                {index < members.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">メンバーがいません</Typography>
          </Paper>
        )}
      </Box>
      <Dialog open={!!removeTarget} onClose={() => setRemoveTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>メンバーを除外しますか？</DialogTitle>
        <DialogContent>
          <Typography>
            「{removeTarget?.user?.display_name ?? removeTarget?.user_id}」をグループから除外します。この操作は元に戻せません。
          </Typography>
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setRemoveTarget(null)}>キャンセル</MuiButton>
          <LoadingButton
            variant="contained"
            color="error"
            loading={removing}
            onClick={() => remove(gid!, removeTarget!.user_id)}
          >
            除外
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </Layout>
  )
}
