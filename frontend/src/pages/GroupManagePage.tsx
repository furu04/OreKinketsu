import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Paper,
  Divider,
  Snackbar,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import PersonRemoveIcon from '@mui/icons-material/PersonRemove'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import LoadingButton from '@mui/lab/LoadingButton'
import { groupApi } from '@/api'
import { EditGroupModal } from '@/components/modals'
import { Layout } from '@/components/layout'
import { Group, GroupMember } from '@/types'
import { useAsync } from '@/hooks'
import { useAuth } from '@/contexts'

export function GroupManagePage() {
  const { groupId } = useParams<{ groupId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [group, setGroup] = useState<Group | null>(null)
  const [members, setMembers] = useState<GroupMember[]>([])
  const [requests, setRequests] = useState<GroupMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [snack, setSnack] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  })
  const [selectedMember, setSelectedMember] = useState<GroupMember | null>(null)
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false)
  const [removingMember, setRemovingMember] = useState(false)
  const [confirmDeleteGroupOpen, setConfirmDeleteGroupOpen] = useState(false)
  const [deletingGroup, setDeletingGroup] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)

  // Check if current user is the group owner
  const isOwner = group && user && group.owner_id === user.id

  useEffect(() => {
    if (!groupId) {
      navigate('/groups')
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const [groupData, membersData] = await Promise.all([
          groupApi.getGroup(groupId),
          groupApi.getMembers(groupId),
        ])
        setGroup(groupData)
        setMembers(membersData)
        // オーナーのみ参加申請を取得
        if (groupData.owner_id === user?.id) {
          const requestsData = await groupApi.getPendingRequests(groupId)
          setRequests(requestsData)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'データの読込に失敗しました'
        setError(message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [groupId, navigate])

  const { execute: approve } = useAsync(groupApi.approveRequest, {
    onSuccess: async () => {
      setSnack({ open: true, message: '参加申請を承認しました', severity: 'success' })
      if (groupId) {
        const [membersData, requestsData] = await Promise.all([
          groupApi.getMembers(groupId),
          groupApi.getPendingRequests(groupId),
        ])
        setMembers(membersData)
        setRequests(requestsData)
      }
    },
    onError: () => setSnack({ open: true, message: '承認に失敗しました', severity: 'error' }),
  })

  const { execute: reject } = useAsync(groupApi.rejectRequest, {
    onSuccess: async () => {
      setSnack({ open: true, message: '参加申請を拒否しました', severity: 'success' })
      if (groupId) {
        const requestsData = await groupApi.getPendingRequests(groupId)
        setRequests(requestsData)
      }
    },
    onError: () => setSnack({ open: true, message: '拒否に失敗しました', severity: 'error' }),
  })

  const handleRemoveMember = async () => {
    if (!selectedMember || !groupId) return

    try {
      setRemovingMember(true)
      await groupApi.removeMember(groupId, selectedMember.user_id)
      setMembers(members.filter((m) => m.user_id !== selectedMember.user_id))
      setSnack({ open: true, message: 'メンバーを除外しました', severity: 'success' })
      setConfirmRemoveOpen(false)
      setSelectedMember(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'メンバーの削除に失敗しました'
      setError(message)
      setSnack({ open: true, message, severity: 'error' })
    } finally {
      setRemovingMember(false)
    }
  }

  const handleDeleteGroup = async () => {
    if (!groupId) return

    try {
      setDeletingGroup(true)
      await groupApi.deleteGroup(groupId)
      setSnack({ open: true, message: 'グループを削除しました', severity: 'success' })
      setTimeout(() => navigate('/groups'), 1500)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'グループの削除に失敗しました'
      setError(message)
      setSnack({ open: true, message, severity: 'error' })
    } finally {
      setDeletingGroup(false)
    }
  }

  const handleEditSuccess = async () => {
    if (!groupId) return
    try {
      const updatedGroup = await groupApi.getGroup(groupId)
      setGroup(updatedGroup)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'グループの更新に失敗しました'
      setError(message)
    }
  }

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Container>
    )
  }

  if (!group) {
    return (
      <Container sx={{ py: 4 }}>
        <Box sx={{ py: 4 }}>
          <Alert severity="error">グループが見つかりません</Alert>
          <Button onClick={() => navigate('/groups')} sx={{ mt: 2 }}>
            グループ一覧に戻る
          </Button>
        </Box>
      </Container>
    )
  }

  const approvedMembers = members.filter((m) => m.status === 'approved')
  const pendingRequests = requests.filter((r) => r.status === 'pending')

  return (
    <Layout>
      <Container sx={{ py: 4, maxWidth: '1000px' }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/groups/${groupId}`)}
          sx={{ mb: 3 }}
        >
          グループ詳細に戻る
        </Button>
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

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* グループ情報 */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5">{group.name}</Typography>
            {isOwner && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => setEditModalOpen(true)}
                >
                  編集
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => setConfirmDeleteGroupOpen(true)}
                >
                  削除
                </Button>
              </Box>
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            グループID: {group.id}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            招待コード: {group.invite_code}
          </Typography>
        </CardContent>
      </Card>

      {/* 参加申請セクション */}
      {pendingRequests.length > 0 && isOwner && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            参加申請 ({pendingRequests.length})
          </Typography>
          <Paper>
            {pendingRequests.map((request, index) => (
              <Box key={request.user_id}>
                <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Typography fontWeight={600}>{request.user?.display_name ?? request.user_id}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(request.requested_at).toLocaleDateString('ja-JP')}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      color="success"
                      size="small"
                      startIcon={<CheckCircleIcon />}
                      onClick={() => approve(group.id, request.user_id)}
                    >
                      承認
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      startIcon={<CancelIcon />}
                      onClick={() => reject(group.id, request.user_id)}
                    >
                      拒否
                    </Button>
                  </Box>
                </Box>
                {index < pendingRequests.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>
        </Box>
      )}

      {/* メンバーリスト */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          メンバー ({approvedMembers.length})
        </Typography>
        <Paper>
          {approvedMembers.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary">メンバーがいません</Typography>
            </Box>
          ) : (
            approvedMembers.map((member, index) => (
              <Box key={member.user_id}>
                <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography fontWeight={600}>
                        {member.user?.display_name ?? member.user_id}
                      </Typography>
                      {member.role === 'owner' && <Chip label="オーナー" size="small" color="primary" />}
                    </Box>
                  </Box>
                  {isOwner && member.role !== 'owner' && (
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      startIcon={<PersonRemoveIcon />}
                      onClick={() => {
                        setSelectedMember(member)
                        setConfirmRemoveOpen(true)
                      }}
                    >
                      除外
                    </Button>
                  )}
                </Box>
                {index < approvedMembers.length - 1 && <Divider />}
              </Box>
            ))
          )}
        </Paper>
      </Box>

      {/* メンバー削除確認ダイアログ */}
      <Dialog open={confirmRemoveOpen} onClose={() => setConfirmRemoveOpen(false)}>
        <DialogTitle>メンバーを削除しますか？</DialogTitle>
        <DialogContent>
          <Typography>
            {selectedMember?.user?.display_name} をメンバーから削除します。この操作は元に戻せません。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmRemoveOpen(false)}>キャンセル</Button>
          <LoadingButton
            onClick={handleRemoveMember}
            color="error"
            loading={removingMember}
            variant="contained"
          >
            削除
          </LoadingButton>
        </DialogActions>
      </Dialog>

      {/* グループ削除確認ダイアログ */}
      <Dialog open={confirmDeleteGroupOpen} onClose={() => setConfirmDeleteGroupOpen(false)}>
        <DialogTitle>グループを削除しますか？</DialogTitle>
        <DialogContent>
          <Typography color="error">
            グループを削除すると、すべての在庫データも削除されます。この操作は元に戻せません。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteGroupOpen(false)}>キャンセル</Button>
          <LoadingButton
            onClick={handleDeleteGroup}
            color="error"
            loading={deletingGroup}
            variant="contained"
          >
            削除
          </LoadingButton>
        </DialogActions>
      </Dialog>

      {/* グループ編集モーダル */}
      {group && (
        <EditGroupModal
          open={editModalOpen}
          group={group}
          onClose={() => setEditModalOpen(false)}
          onSuccess={handleEditSuccess}
        />
      )}
      </Container>
    </Layout>
  )
}
