import { Box, Typography, Paper, Grid } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import PlaceIcon from '@mui/icons-material/Place'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { useFetch } from '@/hooks'
import { locationApi, groupApi } from '@/api'

export function AllLocationsPage() {
  const { data: locations, loading: locationsLoading } = useFetch(
    () => locationApi.getAllLocations(),
    []
  )
  const { data: groups, loading: groupsLoading } = useFetch(
    () => groupApi.getGroups(),
    []
  )

  const groupNameMap = Object.fromEntries((groups ?? []).map((g) => [g.id, g.name]))

  if (locationsLoading || groupsLoading) return <Loading />

  return (
    <Layout>
      <Box sx={{ maxWidth: 1000, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h4" fontWeight={700} sx={{ mb: 2 }}>
          保管場所一覧
        </Typography>

        {!locations || locations.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: 'center' }}>
            <PlaceIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" gutterBottom color="text.secondary">
              保管場所がありません
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {locations.map((location) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={location.id}>
                <Paper
                  component={RouterLink}
                  to={`/groups/${location.group_id}/locations/${location.id}/stocks`}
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
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      {groupNameMap[location.group_id] ?? '不明なグループ'}
                    </Typography>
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
        )}
      </Box>
    </Layout>
  )
}
