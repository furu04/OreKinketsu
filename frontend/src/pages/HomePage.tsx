import { Link as RouterLink, useLocation } from 'react-router-dom'
import { useState, useEffect, useMemo } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MuiButton from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Paper from '@mui/material/Paper'
import Snackbar from '@mui/material/Snackbar'
import Chip from '@mui/material/Chip'
import Avatar from '@mui/material/Avatar'
import Skeleton from '@mui/material/Skeleton'

import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import AddIcon from '@mui/icons-material/Add'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import PlaceIcon from '@mui/icons-material/Place'
import Inventory2Icon from '@mui/icons-material/Inventory2'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'

import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import GroupsIcon from '@mui/icons-material/Groups'
import WavingHandIcon from '@mui/icons-material/WavingHand'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import RefreshIcon from '@mui/icons-material/Refresh'
import { useAuth } from '@/contexts'
import { Layout } from '@/components/layout'
import { GroupCard } from '@/components/features'
import { Loading } from '@/components/common'
import { useFetch } from '@/hooks'
import { groupApi, stockApi, expenseApi } from '@/api'
import { LandingPage } from './LandingPage'
import { CreateGroupModal, JoinGroupModal } from '@/components/modals'
import type { Group, Stock, MonthlySummary } from '@/types'

// ── グループごとの在庫・支出を集約するフック ───────────────────
interface GroupSummary {
  groupId: string
  groupName: string
  stocks: Stock[]
  lowStockItems: Stock[]
  totalStockCount: number
  monthlyExpense: number
  pendingRequestCount: number
}

function useGroupSummaries(groups: Group[] | null, userId?: string) {
  const [summaries, setSummaries] = useState<GroupSummary[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!groups || groups.length === 0) {
      setSummaries([])
      return
    }

    let cancelled = false
    setLoading(true)

    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1

    const fetchAll = async () => {
      const results = await Promise.allSettled(
        groups.map(async (group) => {
          const isOwner = group.owner_id === userId
          const [stocks, monthlySummary, pendingRequests] = await Promise.allSettled([
            stockApi.getStocks(group.id),
            expenseApi.getMonthlySummary(group.id, { year, month }),
            isOwner ? groupApi.getPendingRequests(group.id) : Promise.resolve([]),
          ])

          const stocksData = stocks.status === 'fulfilled' ? stocks.value : []
          const monthlySummaryData: MonthlySummary[] =
            monthlySummary.status === 'fulfilled' ? monthlySummary.value : []
          const pendingRequestsData = pendingRequests.status === 'fulfilled' ? pendingRequests.value : []

          const currentMonthExpense = monthlySummaryData.find(
            (s) => s.year === year && s.month === month
          )

          return {
            groupId: group.id,
            groupName: group.name,
            stocks: stocksData,
            lowStockItems: stocksData.filter((s) => s.quantity <= 1),
            totalStockCount: stocksData.reduce((sum, s) => sum + s.quantity, 0),
            monthlyExpense: currentMonthExpense?.total ?? 0,
            pendingRequestCount: pendingRequestsData.filter((r) => r.status === 'pending').length,
          } as GroupSummary
        })
      )

      if (!cancelled) {
        setSummaries(
          results
            .filter(
              (r): r is PromiseFulfilledResult<GroupSummary> =>
                r.status === 'fulfilled'
            )
            .map((r) => r.value)
        )
        setLoading(false)
      }
    }

    fetchAll()

    return () => {
      cancelled = true
    }
  }, [groups])

  return { summaries, loading }
}

// ── クイックアクションボタン ──────────────────────────────────
interface QuickActionProps {
  icon: React.ReactNode
  label: string
  color: string
  bg: string
  onClick?: () => void
  to?: string
  tutorialId?: string
}

function QuickAction({ icon, label, color, bg, onClick, to, tutorialId }: QuickActionProps) {
  const content = (
    <Paper
      data-tutorial={tutorialId}
      sx={{
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        border: '1px solid',
        borderColor: 'divider',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 8px 24px ${color}22`,
          borderColor: color,
        },
      }}
      onClick={onClick}
    >
      <Avatar
        sx={{
          bgcolor: bg,
          color: color,
          width: 48,
          height: 48,
        }}
      >
        {icon}
      </Avatar>
      <Typography variant="caption" fontWeight={600} textAlign="center" sx={{ lineHeight: 1.3 }}>
        {label}
      </Typography>
    </Paper>
  )

  if (to) {
    return (
      <Box component={RouterLink} to={to} sx={{ textDecoration: 'none', color: 'inherit' }}>
        {content}
      </Box>
    )
  }

  return content
}

// ── 在庫概要カード ───────────────────────────────────────────
function StockSummaryCard({ summary }: { summary: GroupSummary }) {
  const topLowItems = summary.lowStockItems.slice(0, 3)

  return (
    <Paper
      sx={{
        p: 0,
        overflow: 'hidden',
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      {/* ヘッダー */}
      <Box
        sx={{
          px: 2.5,
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: 'grey.50',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Inventory2Icon sx={{ color: 'primary.main', fontSize: 20 }} />
          <Typography variant="subtitle1" fontWeight={700}>
            {summary.groupName}
          </Typography>
        </Box>
        <Tooltip title="詳細を見る">
          <IconButton
            size="small"
            component={RouterLink}
            to={`/groups/${summary.groupId}`}
            sx={{ color: 'text.secondary' }}
          >
            <ArrowForwardIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* ボディ */}
      <Box sx={{ px: 2.5, py: 2 }}>
        {/* 統計バー */}
        <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              在庫アイテム数
            </Typography>
            <Typography variant="h5" fontWeight={800} color="primary.main">
              {summary.stocks.length}
              <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                件
              </Typography>
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              合計数量
            </Typography>
            <Typography variant="h5" fontWeight={800}>
              {summary.totalStockCount}
              <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                個
              </Typography>
            </Typography>
          </Box>
        </Box>

        {/* 要補充アラート */}
        {summary.lowStockItems.length > 0 && (
          <Box
            sx={{
              mt: 1,
              p: 1.5,
              bgcolor: '#fff8e1',
              borderRadius: 2,
              border: '1px solid #ffecb3',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
              <WarningAmberIcon sx={{ fontSize: 16, color: '#f57c00' }} />
              <Typography variant="caption" fontWeight={700} color="#e65100">
                要補充（残り1個以下）: {summary.lowStockItems.length}件
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {topLowItems.map((item) => (
                <Chip
                  key={item.id}
                  label={`${item.product.name}（${item.quantity}個）`}
                  size="small"
                  sx={{
                    bgcolor: '#fff3e0',
                    color: '#e65100',
                    fontWeight: 600,
                    fontSize: '0.7rem',
                  }}
                />
              ))}
              {summary.lowStockItems.length > 3 && (
                <Chip
                  label={`+${summary.lowStockItems.length - 3}件`}
                  size="small"
                  variant="outlined"
                  sx={{ borderColor: '#ffcc80', color: '#e65100', fontWeight: 600, fontSize: '0.7rem' }}
                />
              )}
            </Box>
          </Box>
        )}

        {summary.stocks.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
            在庫アイテムはまだ登録されていません
          </Typography>
        )}
      </Box>
    </Paper>
  )
}

// ── 支出概要カード ───────────────────────────────────────────
function ExpenseSummaryCard({ summaries }: { summaries: GroupSummary[] }) {
  const totalExpense = summaries.reduce((sum, s) => sum + s.monthlyExpense, 0)
  const now = new Date()

  return (
    <Paper
      sx={{
        p: 0,
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #1976d2 0%, #7b1fa2 100%)',
        color: 'white',
      }}
    >
      <Box sx={{ px: 3, py: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, opacity: 0.9 }}>
          <ReceiptLongIcon sx={{ fontSize: 20 }} />
          <Typography variant="subtitle2" fontWeight={600}>
            今月の支出
          </Typography>
          <Chip
            label={`${now.getFullYear()}年${now.getMonth() + 1}月`}
            size="small"
            sx={{
              bgcolor: 'rgba(255,255,255,0.2)',
              color: 'white',
              fontSize: '0.7rem',
              fontWeight: 600,
              ml: 'auto',
            }}
          />
        </Box>

        <Typography variant="h3" fontWeight={800} sx={{ mb: 1 }}>
          ¥{totalExpense.toLocaleString()}
        </Typography>

        {summaries.length > 1 && (
          <>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', my: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {summaries.map((s) => (
                <Box
                  key={s.groupId}
                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" sx={{ opacity: 0.85 }}>
                    {s.groupName}
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    ¥{s.monthlyExpense.toLocaleString()}
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        )}

        {summaries.some((s) => s.monthlyExpense > 0) && (
          <MuiButton
            component={RouterLink}
            to={summaries.length === 1 ? `/groups/${summaries[0].groupId}/expenses` : '/groups'}
            size="small"
            sx={{
              mt: 2,
              color: 'white',
              borderColor: 'rgba(255,255,255,0.4)',
              '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' },
            }}
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
          >
            家計簿を見る
          </MuiButton>
        )}
      </Box>
    </Paper>
  )
}

// ── スケルトンプレースホルダー ─────────────────────────────────
function SummarySkeletons() {
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 8 }}>
        <Paper sx={{ p: 3 }}>
          <Skeleton variant="text" width="40%" height={28} sx={{ mb: 2 }} />
          <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
            <Skeleton variant="rounded" width={80} height={48} />
            <Skeleton variant="rounded" width={80} height={48} />
          </Box>
          <Skeleton variant="rounded" width="100%" height={64} />
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <Skeleton variant="rounded" width="100%" height={180} />
      </Grid>
    </Grid>
  )
}

// ── メインコンポーネント ──────────────────────────────────────
export function HomePage() {
  const { user, loading: authLoading } = useAuth()
  const location = useLocation()
  const [createGroupOpen, setCreateGroupOpen] = useState(false)
  const [joinGroupOpen, setJoinGroupOpen] = useState(false)
  const [joinedSnackbarOpen, setJoinedSnackbarOpen] = useState(false)
  const justJoined = new URLSearchParams(location.search).get('joined') === '1'
  const { data: groups, loading, error, refetch } = useFetch(
    () => groupApi.getGroups(),
    [user]
  )
  const { summaries, loading: summariesLoading } = useGroupSummaries(groups, user?.id)

  // 全グループの低在庫アイテム数
  const totalLowStock = useMemo(
    () => summaries.reduce((sum, s) => sum + s.lowStockItems.length, 0),
    [summaries]
  )

  if (authLoading || loading) return <Loading />

  if (!user) {
    return <LandingPage />
  }

  const now = new Date()
  const greetingTime = now.getHours() < 12 ? 'おはようございます' : now.getHours() < 18 ? 'こんにちは' : 'おつかれさまです'
  const dateStr = now.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })

  return (
    <Layout>
      <Snackbar
        open={joinedSnackbarOpen || justJoined}
        onClose={() => setJoinedSnackbarOpen(false)}
        autoHideDuration={5000}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        message="参加申請を送信しました。グループオーナーの承認をお待ちください。"
      />

      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        {/* ── ウェルカムヘッダー ───────────── */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              {dateStr}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h4" fontWeight={800}>
                {greetingTime}、{user.display_name} さん
              </Typography>
              <WavingHandIcon sx={{ fontSize: 28, color: '#ffb74d' }} />
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {totalLowStock > 0 && (
                <Chip
                  icon={<WarningAmberIcon />}
                  label={`要補充 ${totalLowStock}件`}
                  color="warning"
                  variant="outlined"
                  size="small"
                  sx={{ fontWeight: 700 }}
                />
              )}
              <Tooltip title="データを更新">
                <IconButton size="small" onClick={() => refetch()} sx={{ color: 'text.secondary' }}>
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error.message}</Alert>}

        {/* ── クイックアクション ───────────── */}
        <Box sx={{ mb: 5 }}>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.7rem' }}>
            クイックアクション
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <QuickAction
                icon={<AddIcon />}
                label="グループ作成"
                color="#1976d2"
                bg="#e3f2fd"
                onClick={() => setCreateGroupOpen(true)}
                tutorialId="create-group"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <QuickAction
                icon={<GroupAddIcon />}
                label="グループ参加"
                color="#7b1fa2"
                bg="#f3e5f5"
                onClick={() => setJoinGroupOpen(true)}
                tutorialId="join-group"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <QuickAction
                icon={<GroupsIcon />}
                label="グループ一覧"
                color="#2e7d32"
                bg="#e8f5e9"
                to="/groups"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <QuickAction
                icon={<PlaceIcon />}
                label="全保管場所"
                color="#e65100"
                bg="#fff3e0"
                to="/locations"
              />
            </Grid>
          </Grid>
        </Box>

        {/* ── 在庫 & 支出概要 ─────────────── */}
        {groups && groups.length > 0 && (
          <Box sx={{ mb: 5 }}>
            <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.7rem' }}>
              概要
            </Typography>
            {summariesLoading ? (
              <SummarySkeletons />
            ) : (
              <Grid container spacing={3}>
                {/* 在庫概要カード */}
                <Grid size={{ xs: 12, md: 8 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {summaries.map((summary) => (
                      <StockSummaryCard key={summary.groupId} summary={summary} />
                    ))}
                  </Box>
                </Grid>
                {/* 支出概要カード */}
                <Grid size={{ xs: 12, md: 4 }}>
                  <ExpenseSummaryCard summaries={summaries} />
                </Grid>
              </Grid>
            )}
          </Box>
        )}

        {/* ── 所属グループ ────────────────── */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.7rem' }}>
              所属グループ
            </Typography>
            {groups && groups.length > 0 && (
              <Chip label={`${groups.length}件`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
            )}
          </Box>
          {groups && groups.length > 0 ? (
            <Grid container spacing={2}>
              {groups.map((group) => {
                const summary = summaries.find((s) => s.groupId === group.id)
                return (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={group.id}>
                    <GroupCard group={group} pendingRequestCount={summary?.pendingRequestCount ?? 0} />
                  </Grid>
                )
              })}
            </Grid>
          ) : (
            <Paper sx={{ p: 6, textAlign: 'center' }}>
              <Inventory2Icon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" gutterBottom color="text.secondary">
                まだグループに参加していません
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                グループを作成するか、招待コードでグループに参加しましょう
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <MuiButton variant="contained" startIcon={<AddIcon />} onClick={() => setCreateGroupOpen(true)}>
                  グループを作成
                </MuiButton>
                <MuiButton variant="outlined" startIcon={<GroupAddIcon />} onClick={() => setJoinGroupOpen(true)}>
                  招待コードで参加
                </MuiButton>
              </Box>
            </Paper>
          )}
        </Box>
      </Box>

      <CreateGroupModal
        open={createGroupOpen}
        onClose={() => setCreateGroupOpen(false)}
        onSuccess={() => { refetch() }}
      />
      <JoinGroupModal
        open={joinGroupOpen}
        onClose={() => setJoinGroupOpen(false)}
        onSuccess={() => { refetch(); setJoinedSnackbarOpen(true) }}
      />
    </Layout>
  )
}
