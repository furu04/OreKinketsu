import { useState } from 'react'
import { Link as RouterLink, useParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MuiButton from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import MenuItem from '@mui/material/MenuItem'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import SearchIcon from '@mui/icons-material/Search'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import type { Stock } from '@/types'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { StockCard } from '@/components/features'
import { AddStockManualModal, StockTransactionModal } from '@/components/modals'
import { useAuth } from '@/contexts'
import { useFetch } from '@/hooks'
import { stockApi, locationApi } from '@/api'

export function StockListPage() {
  const { gid, lid } = useParams<{ gid: string; lid: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<'name' | 'quantity_asc' | 'quantity_desc'>('name')
  const [manualModalOpen, setManualModalOpen] = useState(false)
  const [transactionModalOpen, setTransactionModalOpen] = useState(false)
  const [selectedStockId, setSelectedStockId] = useState<string | null>(null)
  const [selectedStockQuantity, setSelectedStockQuantity] = useState(0)

  // AI search state
  const [aiDialogOpen, setAiDialogOpen] = useState(false)
  const [aiQuery, setAiQuery] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [aiMessage, setAiMessage] = useState<string | null>(null)
  const [aiResults, setAiResults] = useState<Stock[] | null>(null)
  const [aiRemaining, setAiRemaining] = useState<number | null>(null)

  const handleAiSearch = async () => {
    if (!aiQuery.trim()) return
    setAiLoading(true)
    setAiError(null)
    setAiMessage(null)
    setAiResults(null)
    try {
      const result = await stockApi.aiSearch(gid!, aiQuery)
      // Filter to current location
      const filtered = result.stocks.filter((s) => s.storage_location_id === lid)
      setAiResults(filtered)
      setAiMessage(result.message)
      if (result.remaining !== undefined) {
        setAiRemaining(result.remaining)
      }
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI検索に失敗しました')
    } finally {
      setAiLoading(false)
    }
  }

  const handleAiDialogClose = () => {
    setAiDialogOpen(false)
    setAiQuery('')
    setAiError(null)
    setAiMessage(null)
    setAiResults(null)
  }

  const { data: location, loading: locationLoading } = useFetch(
    () => locationApi.getLocation(gid!, lid!),
    [gid, lid, user]
  )

  const { data: stocks, loading: stocksLoading, refetch } = useFetch(
    () => stockApi.getStocks(gid!),
    [gid, lid, user]
  )

  if (locationLoading || stocksLoading) return <Loading />

  // user_tags が JSON 文字列だった場合に配列に変換する処理
  const parseUserTags = (tags: string | string[]): string[] => {
    if (typeof tags === 'string') {
      try {
        return JSON.parse(tags || '[]')
      } catch {
        return []
      }
    }
    return Array.isArray(tags) ? tags : []
  }

  const filtered = (stocks ?? [])
    .filter((s) => s.storage_location_id === lid)
    .filter((s) => {
      const userTags = parseUserTags(s.user_tags)
      return (
        s.product.name.toLowerCase().includes(search.toLowerCase()) ||
        (Array.isArray(userTags) && userTags.some((t) => t.toLowerCase().includes(search.toLowerCase())))
      )
    })
    .sort((a, b) => {
      if (sort === 'quantity_asc') return a.quantity - b.quantity
      if (sort === 'quantity_desc') return b.quantity - a.quantity
      return a.product.name.localeCompare(b.product.name, 'ja')
    })

  return (
    <Layout>
      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        <MuiButton startIcon={<ArrowBackIcon />} onClick={() => navigate(`/groups/${gid}`)} sx={{ mb: 2 }}>
          グループに戻る
        </MuiButton>

        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant="h4" fontWeight={800}>
                {location?.name || '在庫一覧'}
              </Typography>
              <MuiButton variant="outlined" startIcon={<EditIcon />} component={RouterLink} to={`/groups/${gid}/locations/${lid}/edit`}>
                編集
              </MuiButton>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <MuiButton
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setManualModalOpen(true)}
              >
                手動追加
              </MuiButton>
            </Box>
          </Box>
          {location?.description && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {location.description}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <TextField
            placeholder="商品名・タグで検索"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <MuiButton
            variant="outlined"
            startIcon={<AutoAwesomeIcon />}
            onClick={() => setAiDialogOpen(true)}
            sx={{ whiteSpace: 'nowrap' }}
          >
            AI検索
          </MuiButton>
          <TextField
            select
            label="並び替え"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="name">商品名順</MenuItem>
            <MenuItem value="quantity_asc">在庫数 少ない順</MenuItem>
            <MenuItem value="quantity_desc">在庫数 多い順</MenuItem>
          </TextField>
        </Box>

        {filtered.length > 0 ? (
          <Grid container spacing={2}>
            {filtered.map((stock) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={stock.id}>
                <StockCard 
                  stock={stock} 
                  groupId={gid!} 
                  locationId={lid!}
                  onAdjust={() => {
                    setSelectedStockId(stock.id)
                    setSelectedStockQuantity(stock.quantity)
                    setTransactionModalOpen(true)
                  }}
                />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            {search ? (
              <Typography color="text.secondary">「{search}」に一致する在庫が見つかりません</Typography>
            ) : (
              <>
                <Typography variant="h6" gutterBottom color="text.secondary">
                  在庫がまだありません
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2, flexWrap: 'wrap' }}>
                  <MuiButton variant="contained" startIcon={<AddIcon />} onClick={() => setManualModalOpen(true)}>
                    手動で追加
                  </MuiButton>
                </Box>
              </>
            )}
          </Paper>
        )}
      </Box>

      {/* AI検索ダイアログ */}
      <Dialog open={aiDialogOpen} onClose={handleAiDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AutoAwesomeIcon color="primary" />
          AI検索
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            自然言語で在庫を検索できます。例:「飲み物を教えて」「数が少ないもの」「食品カテゴリ」
          </Typography>
          <TextField
            fullWidth
            placeholder="質問を入力してください"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAiSearch() }}
            disabled={aiLoading}
            autoFocus
          />
          {aiLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <CircularProgress size={32} />
            </Box>
          )}
          {aiError && (
            <Alert severity="error" sx={{ mt: 2 }}>{aiError}</Alert>
          )}
          {aiMessage && (
            <Alert severity="info" sx={{ mt: 2 }}>{aiMessage}</Alert>
          )}
          {aiRemaining !== null && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'right' }}>
              本日の残り検索回数: {aiRemaining}回
            </Typography>
          )}
          {aiResults !== null && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                該当する在庫: {aiResults.length}件
              </Typography>
              <Grid container spacing={2}>
                {aiResults.map((stock) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={stock.id}>
                    <StockCard
                      stock={stock}
                      groupId={gid!}
                      locationId={lid!}
                      onAdjust={() => {
                        handleAiDialogClose()
                        setSelectedStockId(stock.id)
                        setSelectedStockQuantity(stock.quantity)
                        setTransactionModalOpen(true)
                      }}
                    />
                  </Grid>
                ))}
                {aiResults.length === 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Typography color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                      この場所に該当する在庫が見つかりませんでした
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={handleAiDialogClose}>閉じる</MuiButton>
          <MuiButton
            variant="contained"
            onClick={handleAiSearch}
            disabled={aiLoading || !aiQuery.trim()}
            startIcon={<AutoAwesomeIcon />}
          >
            検索
          </MuiButton>
        </DialogActions>
      </Dialog>

      {/* モーダル */}
      <AddStockManualModal
        open={manualModalOpen}
        groupId={gid!}
        locationId={lid!}
        onClose={() => setManualModalOpen(false)}
        onSuccess={() => {
          setManualModalOpen(false)
          refetch()
        }}
      />
      {selectedStockId && (
        <StockTransactionModal
          open={transactionModalOpen}
          groupId={gid!}
          locationId={lid!}
          stockId={selectedStockId}
          currentStock={selectedStockQuantity}
          onClose={() => setTransactionModalOpen(false)}
          onSuccess={() => {
            setTransactionModalOpen(false)
            refetch()
          }}
        />
      )}
    </Layout>
  )
}
