import { ReactNode, useState, useEffect, useCallback } from 'react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Fab from '@mui/material/Fab'
import Tooltip from '@mui/material/Tooltip'
import HelpOutlineIcon from '@mui/icons-material/HelpOutline'
import Joyride, { CallBackProps, STATUS, type Step } from 'react-joyride'
import { useNavigate } from 'react-router-dom'
import { Header } from './Header'
import { BottomNavigation } from './BottomNavigation'
import { useAuth } from '@/contexts'

const TUTORIAL_DONE_KEY = 'ore-kinketsu_tutorial_done'

function navTarget(id: string): string {
  return `[data-tutorial="${id}"]`
}

function buildSteps(): Step[] {
  return [
    {
      target: 'body',
      placement: 'center',
      disableBeacon: true,
      title: '俺金欠へようこそ！',
      content: '家族やグループで在庫と家計をスマートに管理できるアプリです。簡単なガイドを始めます。',
    },
    {
      target: '[data-tutorial="create-group"]',
      disableBeacon: true,
      title: 'グループを作成する',
      content: 'まずここからグループを作りましょう。家族や同居人と共有できます。',
    },
    {
      target: '[data-tutorial="join-group"]',
      disableBeacon: true,
      title: 'グループに参加する',
      content: '招待コードがある場合はここから既存のグループに参加申請できます。',
    },
    {
      target: navTarget('nav-locations'),
      disableBeacon: true,
      title: '保管場所',
      content: '「冷蔵庫」「棚」などの保管場所を管理します。保管場所ごとに在庫を把握できます。',
    },
    {
      target: navTarget('nav-add'),
      disableBeacon: true,
      title: '在庫を追加する',
      content: '手動で在庫を追加します。グループを選択してから使えます。',
    },
    {
      target: '[data-tutorial="help-fab"]',
      placement: 'left',
      disableBeacon: true,
      title: 'いつでも確認できます',
      content: 'このボタンからいつでもガイドを開き直せます。',
    },
  ]
}

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const [runTour, setRunTour] = useState(false)
  const [steps, setSteps] = useState<Step[]>([])

  const startTour = useCallback(() => {
    setSteps(buildSteps())
    setRunTour(true)
  }, [])

  useEffect(() => {
    if (user && localStorage.getItem('ore-kinketsu_show_tutorial') === 'true') {
      localStorage.removeItem('ore-kinketsu_show_tutorial')
      navigate('/')
      setTimeout(startTour, 300)
    }
  }, [user, navigate, startTour])

  const handleStartTour = useCallback(() => {
    navigate('/')
    setTimeout(startTour, 300)
  }, [navigate, startTour])

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      setRunTour(false)
      localStorage.setItem(TUTORIAL_DONE_KEY, 'true')
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Joyride
        steps={steps}
        run={runTour}
        continuous
        showSkipButton
        showProgress
        scrollToFirstStep
        spotlightClicks={false}
        callback={handleJoyrideCallback}
        locale={{
          back: '戻る',
          close: '閉じる',
          last: '完了',
          next: '次へ',
          nextLabelWithProgress: '次へ ({step} / {steps})',
          skip: 'スキップ',
        }}
        styles={{
          options: {
            primaryColor: '#1976d2',
            zIndex: 10000,
          },
          spotlight: {
            borderRadius: 8,
          },
          tooltip: {
            borderRadius: 12,
            fontSize: 14,
          },
          tooltipTitle: {
            fontSize: 16,
            fontWeight: 700,
          },
        }}
      />
      <Header />
      <Container component="main" maxWidth="lg" sx={{ flex: 1, py: 4, pb: { xs: 10, md: 4 } }}>
        {children}
      </Container>
      <BottomNavigation />
      <Box
        component="footer"
        sx={{
          py: 1,
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'text.disabled',
          pb: { xs: 8, md: 1 },
        }}
      >
        This software is licensed under the{' '}
        <a
          href="https://www.gnu.org/licenses/agpl-3.0.html"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'inherit' }}
        >
          GNU Affero General Public License v3.0 (AGPL-3.0)
        </a>
        {' · '}
        <RouterLink to="/terms" style={{ color: 'inherit' }}>利用規約</RouterLink>
        {' · '}
        <RouterLink to="/privacy" style={{ color: 'inherit' }}>プライバシーポリシー</RouterLink>
      </Box>
      {user && isHomePage && (
        <Tooltip title="使い方を見る" placement="left">
          <Fab
            data-tutorial="help-fab"
            size="medium"
            onClick={handleStartTour}
            sx={{
              position: 'fixed',
              bottom: { xs: 72, md: 24 },
              right: 24,
              zIndex: 1200,
              bgcolor: 'background.paper',
              color: 'text.secondary',
              boxShadow: 3,
              '&:hover': { bgcolor: 'primary.main', color: 'white' },
            }}
            aria-label="使い方を見る"
          >
            <HelpOutlineIcon />
          </Fab>
        </Tooltip>
      )}
    </Box>
  )
}
