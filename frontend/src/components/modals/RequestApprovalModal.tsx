import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  Divider,
  Alert,
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import { groupApi } from '@/api'
import { GroupMember } from '@/types'
import { useAsync } from '@/hooks'

interface RequestApprovalModalProps {
  open: boolean
  groupId: string
  onClose: () => void
  onSuccessApprove?: () => void
  onSuccessReject?: () => void
}

export function RequestApprovalModal({
  open,
  groupId,
  onClose,
  onSuccessApprove,
  onSuccessReject,
}: RequestApprovalModalProps) {
  const [requests, setRequests] = useState<GroupMember[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && groupId) {
      const fetchRequests = async () => {
        try {
          setLoading(true)
          setError(null)
          const data = await groupApi.getPendingRequests(groupId)
          setRequests(data)
        } catch (err) {
          const message = err instanceof Error ? err.message : 'データの読込に失敗しました'
          setError(message)
        } finally {
          setLoading(false)
        }
      }
      fetchRequests()
    }
  }, [open, groupId])

  const fetchRequests = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await groupApi.getPendingRequests(groupId)
      setRequests(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'データの読込に失敗しました'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const { execute: approve, loading: approving } = useAsync(groupApi.approveRequest, {
    onSuccess: async () => {
      await fetchRequests()
      onSuccessApprove?.()
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : '承認に失敗しました')
    },
  })

  const { execute: reject, loading: rejecting } = useAsync(groupApi.rejectRequest, {
    onSuccess: async () => {
      await fetchRequests()
      onSuccessReject?.()
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : '拒否に失敗しました')
    },
  })

  const pendingRequests = requests.filter((r) => r.status === 'pending')

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>メンバー申請承認</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Typography color="text.secondary">読み込み中...</Typography>
        ) : pendingRequests.length === 0 ? (
          <Typography color="text.secondary">申請がありません</Typography>
        ) : (
          <Box sx={{ mt: 2 }}>
            {pendingRequests.map((request, index) => (
              <Box key={request.user_id}>
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Typography fontWeight={600}>
                      {request.user?.display_name ?? request.user_id}
                    </Typography>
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
                      onClick={() => approve(groupId, request.user_id)}
                      disabled={approving || rejecting}
                    >
                      承認
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      startIcon={<CancelIcon />}
                      onClick={() => reject(groupId, request.user_id)}
                      disabled={approving || rejecting}
                    >
                      拒否
                    </Button>
                  </Box>
                </Box>
                {index < pendingRequests.length - 1 && <Divider />}
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>閉じる</Button>
      </DialogActions>
    </Dialog>
  )
}
