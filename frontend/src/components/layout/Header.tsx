import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Snackbar from '@mui/material/Snackbar'
import Tooltip from '@mui/material/Tooltip'
import HomeIcon from '@mui/icons-material/Home'
import InventoryIcon from '@mui/icons-material/Inventory2'
import PersonIcon from '@mui/icons-material/Person'
import GroupsIcon from '@mui/icons-material/Groups'
import { useAuth } from '@/contexts'
import { useGroup } from '@/contexts/GroupContext'

export function Header() {
  const { user } = useAuth()
  const { selectedGroup } = useGroup()
  const location = useLocation()
  const navigate = useNavigate()
  const [noGroupSnack, setNoGroupSnack] = useState(false)

  const desktopNavItems = [
    { label: 'ホーム', path: '/', icon: <HomeIcon fontSize="small" />, matchExact: true, requiresGroup: false, tutorialId: 'nav-home' },
    { label: 'グループ', path: '/groups', icon: <GroupsIcon fontSize="small" />, matchExact: true, requiresGroup: false, tutorialId: 'nav-groups' },
    { label: '保管場所', path: '/locations', icon: <InventoryIcon fontSize="small" />, matchExact: true, requiresGroup: false, tutorialId: 'nav-locations' },
    { label: 'プロフィール', path: '/profile', icon: <PersonIcon fontSize="small" />, requiresGroup: false, tutorialId: 'nav-profile' },
  ]

  const isActive = (item: typeof desktopNavItems[0]) => {
    if (item.matchExact) return location.pathname === item.path
    return item.path ? location.pathname.startsWith(item.path) : false
  }

  const handleNavClick = (item: typeof desktopNavItems[0]) => {
    if (item.requiresGroup && !selectedGroup) {
      setNoGroupSnack(true)
      return
    }
    if (item.path) navigate(item.path)
  }

  return (
    <>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          borderRadius: 0,
          background: 'linear-gradient(135deg, #1565c0 0%, #6a1b9a 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Toolbar sx={{ maxWidth: 1200, width: '100%', mx: 'auto' }}>
          <Box component={RouterLink} to="/" sx={{ mr: 3, display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <Box component="img" src="/orekinketsu-white-touka.png" alt="俺金欠" sx={{ height: 40, width: 'auto' }} />
          </Box>
          {user && (
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flex: 1 }}>
              {desktopNavItems.map((item) => {
                const disabled = item.requiresGroup && !selectedGroup
                return (
                  <Tooltip
                    key={item.label}
                    title={disabled ? 'グループを作成または参加してから使えます' : ''}
                    placement="bottom"
                  >
                    <span>
                      <Button
                        color="inherit"
                        data-tutorial={item.tutorialId}
                        onClick={() => handleNavClick(item)}
                        startIcon={item.icon}
                        sx={{
                          borderRadius: 3,
                          px: 1.5,
                          fontWeight: isActive(item) ? 700 : 500,
                          opacity: disabled ? 0.45 : 1,
                          cursor: disabled ? 'not-allowed' : 'pointer',
                          backgroundColor: isActive(item) ? 'rgba(255,255,255,0.2)' : 'transparent',
                          backdropFilter: isActive(item) ? 'blur(8px)' : 'none',
                          border: isActive(item) ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                          '&:hover': {
                            backgroundColor: disabled ? 'transparent' : 'rgba(255,255,255,0.15)',
                            transform: 'none',
                          },
                        }}
                      >
                        {item.label}
                      </Button>
                    </span>
                  </Tooltip>
                )
              })}
            </Box>
          )}
          {!user && (
            <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
              <Button color="inherit" component={RouterLink} to="/login">
                ログイン
              </Button>
              <Button
                color="inherit"
                component={RouterLink}
                to="/register"
                variant="outlined"
                sx={{ borderColor: 'rgba(255,255,255,0.5)', '&:hover': { transform: 'none' } }}
              >
                登録
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Snackbar
        open={noGroupSnack}
        autoHideDuration={3000}
        onClose={() => setNoGroupSnack(false)}
        message="グループを作成または参加してから使えます"
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </>
  )
}
