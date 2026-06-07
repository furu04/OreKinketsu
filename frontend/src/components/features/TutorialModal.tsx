import { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MobileStepper from '@mui/material/MobileStepper'
import Typography from '@mui/material/Typography'
import CelebrationIcon from '@mui/icons-material/Celebration'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import PlaceIcon from '@mui/icons-material/Place'
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import { useNavigate } from 'react-router-dom'
import { useGroup } from '@/contexts'

const STORAGE_KEY = 'ore-kinketsu_tutorial_step'

interface Step {
  title: string
  description: string
  icon: React.ReactNode
  action?: {
    label: string
    getPath: (groupId?: string) => string
    requiresGroup?: boolean
  }
}

const steps: Step[] = [
  {
    title: '俺金欠へようこそ！',
    description: '家族やグループで在庫と家計をスマートに管理できるアプリです。商品名を入力して在庫を登録し、二重買いを防止しながら家計簿を自動で管理できます。',
    icon: <CelebrationIcon sx={{ fontSize: 72, color: 'primary.main' }} />,
  },
  {
    title: 'グループを作成・参加する',
    description: 'まずはホーム画面から「グループ作成」または「グループ参加」を選びましょう。家族や同居人と一緒に使うグループを作るか、招待コードを使って既存のグループに参加申請できます。',
    icon: <GroupAddIcon sx={{ fontSize: 72, color: 'success.main' }} />,
    action: {
      label: 'グループを作成してみる',
      getPath: () => '/groups/new',
    },
  },
  {
    title: '保管場所を設定する',
    description: 'グループ内に「冷蔵庫」「棚」などの保管場所を作りましょう。保管場所ごとに在庫を管理することで、どこに何があるかすぐに把握できます。',
    icon: <PlaceIcon sx={{ fontSize: 72, color: 'secondary.main' }} />,
    action: {
      label: '保管場所を見てみる',
      getPath: (groupId) => groupId ? `/groups/${groupId}/locations` : '/locations',
      requiresGroup: true,
    },
  },
  {
    title: '在庫を追加する',
    description: 'グループ画面から在庫を追加できます。商品名や説明を入力して在庫を登録しましょう。',
    icon: <AddShoppingCartIcon sx={{ fontSize: 72, color: 'warning.main' }} />,
    action: {
      label: '在庫を追加してみる',
      getPath: (groupId) => groupId ? `/groups/${groupId}/stocks/add` : '/',
      requiresGroup: true,
    },
  },
  {
    title: '家計簿を確認する',
    description: 'グループ画面の「家計簿」から購入履歴を確認できます。月別・カテゴリ別・メンバー別に支出を集計して表示します。在庫に購入・消費を記録すると自動的に家計簿に反映されます。',
    icon: <ReceiptLongIcon sx={{ fontSize: 72, color: 'info.main' }} />,
    action: {
      label: '家計簿を見てみる',
      getPath: (groupId) => groupId ? `/groups/${groupId}/expenses` : '/',
      requiresGroup: true,
    },
  },
  {
    title: '準備完了！',
    description: 'これで俺金欠の基本操作はバッチリです。さっそくグループを作って使い始めましょう！わからないことがあれば、右下の？ボタンからいつでもこのガイドを開けます。',
    icon: <CheckCircleIcon sx={{ fontSize: 72, color: 'success.main' }} />,
  },
]

interface TutorialModalProps {
  open: boolean
  onClose: () => void
}

export function TutorialModal({ open, onClose }: TutorialModalProps) {
  const navigate = useNavigate()
  const { selectedGroup } = useGroup()

  const [activeStep, setActiveStep] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    const n = saved ? parseInt(saved, 10) : 0
    return n >= 0 && n < steps.length ? n : 0
  })

  useEffect(() => {
    if (open) {
      const saved = localStorage.getItem(STORAGE_KEY)
      const n = saved ? parseInt(saved, 10) : 0
      setActiveStep(n >= 0 && n < steps.length ? n : 0)
    }
  }, [open])

  const maxSteps = steps.length
  const isLast = activeStep === maxSteps - 1
  const step = steps[activeStep]

  const saveStep = (n: number) => {
    localStorage.setItem(STORAGE_KEY, String(n))
    setActiveStep(n)
  }

  const handleNext = () => {
    if (isLast) {
      handleClose()
    } else {
      saveStep(activeStep + 1)
    }
  }

  const handleBack = () => {
    saveStep(activeStep - 1)
  }

  const handleClose = () => {
    localStorage.removeItem(STORAGE_KEY)
    setActiveStep(0)
    onClose()
  }

  const handleSkip = () => {
    localStorage.removeItem(STORAGE_KEY)
    setActiveStep(0)
    onClose()
  }

  const handleAction = () => {
    if (!step.action) return
    const path = step.action.getPath(selectedGroup?.id)
    saveStep(activeStep + 1 < maxSteps ? activeStep + 1 : activeStep)
    onClose()
    navigate(path)
  }

  return (
    <Dialog open={open} onClose={handleSkip} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textAlign: 'center', pb: 0, fontWeight: 700 }}>
        {step.title}
      </DialogTitle>
      <DialogContent sx={{ pt: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 2 }}>
          {step.icon}
          <Typography variant="body1" textAlign="center" color="text.secondary">
            {step.description}
          </Typography>
          {step.action && (
            <Button
              variant="outlined"
              startIcon={<OpenInNewIcon />}
              onClick={handleAction}
              fullWidth
              sx={{ mt: 1 }}
              color={step.action.requiresGroup && !selectedGroup ? 'inherit' : 'primary'}
            >
              {step.action.requiresGroup && !selectedGroup
                ? `${step.action.label}（グループ選択後に有効）`
                : step.action.label}
            </Button>
          )}
        </Box>
        <MobileStepper
          variant="dots"
          steps={maxSteps}
          position="static"
          activeStep={activeStep}
          sx={{ justifyContent: 'center', background: 'transparent' }}
          nextButton={null}
          backButton={null}
        />
        <Box sx={{ textAlign: 'center', mt: 0.5 }}>
          <Chip label={`${activeStep + 1} / ${maxSteps}`} size="small" variant="outlined" />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'space-between' }}>
        <Button
          onClick={handleBack}
          disabled={activeStep === 0}
          variant="outlined"
          size="small"
        >
          戻る
        </Button>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {!isLast && (
            <Button size="small" color="inherit" onClick={handleSkip} sx={{ color: 'text.secondary' }}>
              スキップ
            </Button>
          )}
          <Button onClick={handleNext} variant="contained" size="small">
            {isLast ? '始める' : '次へ'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}
