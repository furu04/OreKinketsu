import { useState } from 'react'
import { Box, Typography, Paper, Grid } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import AddIcon from '@mui/icons-material/Add'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import GroupIcon from '@mui/icons-material/Group'
import MuiButton from '@mui/material/Button'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { GroupCard } from '@/components/features'
import { CreateGroupModal, JoinGroupModal } from '@/components/modals'
import { useFetch } from '@/hooks'
import { groupApi } from '@/api'

export function GroupListPage() {
  const [createGroupModalOpen, setCreateGroupModalOpen] = useState(false)
  const [joinGroupModalOpen, setJoinGroupModalOpen] = useState(false)
  const navigate = useNavigate()
  const { data: groups, loading, refetch } = useFetch(() => groupApi.getGroups(), [])

  if (loading) return <Loading />

  return (
    <Layout>
      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" fontWeight={800}>
            グループ一覧
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <MuiButton variant="contained" startIcon={<AddIcon />} onClick={() => setCreateGroupModalOpen(true)}>
              グループ作成
            </MuiButton>
            <MuiButton variant="outlined" startIcon={<GroupAddIcon />} onClick={() => setJoinGroupModalOpen(true)}>
              グループ参加
            </MuiButton>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {!groups || groups.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <GroupIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" gutterBottom color="text.secondary">
              グループがまだありません
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              グループを作成するか、招待コードでグループに参加しましょう
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <MuiButton variant="contained" startIcon={<AddIcon />} onClick={() => setCreateGroupModalOpen(true)}>
                グループを作成
              </MuiButton>
              <MuiButton variant="outlined" startIcon={<GroupAddIcon />} onClick={() => setJoinGroupModalOpen(true)}>
                招待コードで参加
              </MuiButton>
            </Box>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {groups.map((group) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={group.id}>
                <GroupCard group={group} />
              </Grid>
            ))}
          </Grid>
        )}
        </Box>
      </Box>
      <CreateGroupModal
        open={createGroupModalOpen}
        onClose={() => setCreateGroupModalOpen(false)}
        onSuccess={(groupId) => {
          navigate(`/groups/${groupId}`)
        }}
      />
      <JoinGroupModal
        open={joinGroupModalOpen}
        onClose={() => setJoinGroupModalOpen(false)}
        onSuccess={() => {
          refetch()
        }}
      />
    </Layout>
  )
}
