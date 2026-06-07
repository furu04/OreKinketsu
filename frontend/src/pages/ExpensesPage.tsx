import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import MuiButton from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
// import Divider from '@mui/material/Divider'
import Alert from '@mui/material/Alert'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
// import CategoryIcon from '@mui/icons-material/Category'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { useFetch } from '@/hooks'
import { expenseApi } from '@/api'

export function ExpensesPage() {
  const { gid } = useParams<{ gid: string }>()
  const navigate = useNavigate()
  const currentDate = new Date()
  const [year, setYear] = useState(currentDate.getFullYear())
  const [month, setMonth] = useState(currentDate.getMonth() + 1)
  const [yearlyData, setYearlyData] = useState<Array<{ month: number; amount: number }>>([])
  const [loadingYearly, setLoadingYearly] = useState(false)

  const { data: monthly, loading: monthlyLoading, error: monthlyError } = useFetch(
    () => expenseApi.getMonthlySummary(gid!, { year, month }),
    [gid, year, month]
  )

  // 年間データを取得
  useEffect(() => {
    if (!gid) return
    const fetchYearlyData = async () => {
      setLoadingYearly(true)
      try {
        const monthsData = await Promise.all(
          Array.from({ length: 12 }, (_, i) =>
            expenseApi.getMonthlySummary(gid, { year, month: i + 1 })
          )
        )
        const chartData = monthsData.map((data, index) => ({
          month: index + 1,
          amount: data[0]?.total || 0,
        }))
        setYearlyData(chartData)
      } catch (error) {
        console.error('Failed to fetch yearly data:', error)
      } finally {
        setLoadingYearly(false)
      }
    }
    fetchYearlyData()
  }, [gid, year])

  // const { data: byCategory, loading: categoryLoading, error: categoryError } = useFetch(
  //   () => expenseApi.getCategoryExpenses(gid!, { year, month }),
  //   [gid, year, month]
  // )

  // const { data: byUser, loading: userLoading, error: userError } = useFetch(
  //   () => expenseApi.getUserExpenses(gid!, { year, month }),
  //   [gid, year, month]
  // )

  if (monthlyLoading || loadingYearly) return <Loading />

  const total = monthly?.[0]?.total || 0

  return (
    <Layout>
      <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
        <MuiButton
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/groups/${gid}`)}
          sx={{ mb: 2 }}
        >
          グループに戻る
        </MuiButton>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" fontWeight={800}>
            家計簿
          </Typography>
          {/* <MuiButton
            variant="outlined"
            startIcon={<CategoryIcon />}
            onClick={() => navigate(`/groups/${gid}/categories`)}
          >
            カテゴリ管理
          </MuiButton> */}
        </Box>

        {(monthlyError) && (
          <Alert severity="error" sx={{ mb: 3 }}>
            データの取得に失敗しました。再度お試しください。
          </Alert>
        )}

        {/* 年別グラフ */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
            年間支出推移 ({year}年)
          </Typography>
          {loadingYearly ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">グラフを読み込み中...</Typography>
            </Box>
          ) : yearlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={yearlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tickFormatter={(value) => `${value}月`}
                />
                <YAxis />
                <Tooltip
                  formatter={(value) => `¥${(value as number).toLocaleString()}`}
                  labelFormatter={(label) => `${label}月`}
                />
                <Legend />
                <Bar dataKey="amount" name="支出" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">このグラフデータはありません</Typography>
            </Box>
          )}
        </Paper>

        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          <TextField
            select
            label="年"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            sx={{ minWidth: 120, flex: { xs: 1, sm: 'unset' } }}
          >
            {Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - i).map((y) => (
              <MenuItem key={y} value={y}>
                {y}年
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="月"
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            sx={{ minWidth: 100, flex: { xs: 1, sm: 'unset' } }}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <MenuItem key={m} value={m}>
                {m}月
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Paper sx={{ p: 4, mb: 4, textAlign: 'center' }}>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            月次支出
          </Typography>
          <Typography variant="h3" fontWeight={700}>
            ¥{total.toLocaleString()}
          </Typography>
        </Paper>

        {/* <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
          カテゴリ別支出
        </Typography>
        {byCategory && byCategory.length > 0 ? (
          <Paper sx={{ mb: 4 }}>
            {byCategory.map((item, index) => (
              <Box key={item.category_id}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 3, py: 2 }}>
                  <Typography>{item.category_name}</Typography>
                  <Typography fontWeight={600}>¥{(item.amount || 0).toLocaleString()}</Typography>
                </Box>
                {index < byCategory.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>
        ) : (
          <Paper sx={{ p: 4, mb: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">この月の購入記録はありません</Typography>
          </Paper>
        )}

        <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
          ユーザー別支出
        </Typography>
        {byUser && byUser.length > 0 ? (
          <Paper>
            {byUser.map((item, index) => (
              <Box key={item.user_id}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 3, py: 2 }}>
                  <Typography>{item.user_display_name}</Typography>
                  <Typography fontWeight={600}>¥{(item.amount || 0).toLocaleString()}</Typography>
                </Box>
                {index < byUser.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">この月の購入記録はありません</Typography>
          </Paper>
        )} */}
      </Box>
    </Layout>
  )
}
