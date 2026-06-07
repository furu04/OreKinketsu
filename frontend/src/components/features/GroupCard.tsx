import { Link } from 'react-router-dom'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'
import GroupIcon from '@mui/icons-material/Group'
import AssignmentIcon from '@mui/icons-material/Assignment'
import type { Group } from '@/types'

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #fd7943 0%, #fdbb2d 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
]

function pickGradient(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length]
}

interface GroupCardProps {
  group: Group
  pendingRequestCount?: number
}

export function GroupCard({ group, pendingRequestCount = 0 }: GroupCardProps) {
  const gradient = pickGradient(group.name)

  return (
    <Card sx={{
      height: '100%',
      overflow: 'hidden',
      transition: 'all 0.2s ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: 4,
      },
    }}>
      <CardActionArea component={Link} to={`/groups/${group.id}`} sx={{ height: '100%' }}>
        {/* カラーバナー */}
        <Box
          sx={{
            height: 6,
            background: gradient,
          }}
        />
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, pt: 2 }}>
          <Avatar
            sx={{
              background: gradient,
              width: 48,
              height: 48,
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}
          >
            <GroupIcon />
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h6" noWrap fontWeight={700}>
              {group.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              作成日: {new Date(group.created_at).toLocaleDateString('ja-JP')}
            </Typography>
            {pendingRequestCount > 0 && (
              <Chip
                icon={<AssignmentIcon sx={{ fontSize: '14px !important' }} />}
                label={`参加申請 ${pendingRequestCount}件`}
                size="small"
                color="warning"
                sx={{ mt: 0.5, fontWeight: 700 }}
              />
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
