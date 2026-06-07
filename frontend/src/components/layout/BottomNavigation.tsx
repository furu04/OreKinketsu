import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Paper from '@mui/material/Paper'
import MuiBottomNavigation from '@mui/material/BottomNavigation'
import BottomNavigationAction from '@mui/material/BottomNavigationAction'
import Snackbar from '@mui/material/Snackbar'
import HomeIcon from '@mui/icons-material/Home'
import PlaceIcon from '@mui/icons-material/Place'
import GroupsIcon from '@mui/icons-material/Groups'
import PersonIcon from '@mui/icons-material/Person'
import { useGroup } from '@/contexts/GroupContext'
import { useAuth } from '@/contexts/AuthContext'

export function BottomNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  const { selectedGroup } = useGroup()
  const { user } = useAuth()
  const [noGroupSnack, setNoGroupSnack] = useState(false)

  if (!user) return null

  const navItems = [
    { label: 'ホーム', path: '/', icon: <HomeIcon />, ariaLabel: 'ホームへ移動', matchExact: true, requiresGroup: false, tutorialId: 'nav-home' },
    { label: 'グループ', path: '/groups', icon: <GroupsIcon />, ariaLabel: 'グループへ移動', matchExact: true, requiresGroup: false, tutorialId: 'nav-groups' },
    { label: '保管場所', path: '/locations', icon: <PlaceIcon />, ariaLabel: '保管場所一覧へ移動', matchFn: (p: string) => p === '/locations', requiresGroup: false, tutorialId: 'nav-locations' },
    { label: 'プロフィール', path: '/profile', icon: <PersonIcon />, ariaLabel: 'プロフィールへ移動', requiresGroup: false, tutorialId: 'nav-profile' },
  ]

  const currentValue = navItems.findIndex((item) => {
    if (item.matchExact) return location.pathname === item.path
    if (item.matchFn) return item.matchFn(location.pathname)
    return item.path ? location.pathname.startsWith(item.path) : false
  })

  return (
    <>
      <Paper
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1100, borderRadius: 0, display: { md: 'none' } }}
        elevation={8}
        role="navigation"
        aria-label="メインナビゲーション"
      >
        <MuiBottomNavigation
          value={currentValue >= 0 ? currentValue : false}
          onChange={(_event, newValue) => {
            const item = navItems[newValue]
            if (item.requiresGroup && !selectedGroup) {
              setNoGroupSnack(true)
              return
            }
            if (item.path) navigate(item.path)
          }}
          showLabels
        >
          {navItems.map((item) => {
            const disabled = item.requiresGroup && !selectedGroup
            return (
              <BottomNavigationAction
                key={item.label}
                label={item.label}
                icon={item.icon}
                aria-label={item.ariaLabel}
                data-tutorial={item.tutorialId}
                sx={{ opacity: disabled ? 0.4 : 1, whiteSpace: 'nowrap' }}
              />
            )
          })}
        </MuiBottomNavigation>
      </Paper>
      <Snackbar
        open={noGroupSnack}
        autoHideDuration={3000}
        onClose={() => setNoGroupSnack(false)}
        message="グループを作成または参加してから使えます"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  )
}
