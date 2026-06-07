import { Link as RouterLink } from 'react-router-dom'
import { useRef, useEffect, useState, useCallback } from 'react'
import { keyframes } from '@emotion/react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Inventory2Icon from '@mui/icons-material/Inventory2'
import BlockIcon from '@mui/icons-material/Block'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import GroupsIcon from '@mui/icons-material/Groups'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogActions from '@mui/material/DialogActions'

// ── Keyframe アニメーション ────────────────────────────────────

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(40px); }
  to   { opacity: 1; transform: translateY(0); }
`

const floatY = keyframes`
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-20px); }
`

const gradientMove = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const pulseShadow = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.55); }
  50%       { box-shadow: 0 0 0 16px rgba(255,255,255,0); }
`

const ripple = keyframes`
  0%   { transform: scale(1); opacity: 0.5; }
  100% { transform: scale(2.4); opacity: 0; }
`

const spinOnce = keyframes`
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
`

const shimmer = keyframes`
  0%   { left: -100%; }
  100% { left: 160%; }
`


const wave = keyframes`
  0%   { transform: translateX(0); }
  50%  { transform: translateX(25px); }
  100% { transform: translateX(0); }
`

const fallDown = keyframes`
  0%   { transform: translateY(-2rem) rotate(0deg);    opacity: 0; }
  10%  { opacity: 0.7; }
  90%  { opacity: 0.5; }
  100% { transform: translateY(120vh) rotate(360deg);  opacity: 0; }
`

const coinSpin3d = keyframes`
  from { transform: rotateY(0deg); }
  to   { transform: rotateY(360deg); }
`

const barrierPulse = keyframes`
  0%, 100% { transform: translate(-50%, -50%) scale(1);   opacity: 0.25; border-color: rgba(255,220,50,0.35); }
  50%      { transform: translate(-50%, -50%) scale(1.06); opacity: 0.7;  border-color: rgba(255,220,50,0.9); }
`

const centerGlow = keyframes`
  0%, 100% { box-shadow: 0 0 20px 4px rgba(255,215,0,0.35); }
  50%      { box-shadow: 0 0 40px 12px rgba(255,215,0,0.65); }
`

const angelFloat = keyframes`
  0%, 100% { transform: translateY(0) rotate(-3deg); }
  50%      { transform: translateY(-10px) rotate(3deg); }
`

const haloGlow = keyframes`
  0%, 100% { opacity: 0.5; transform: translateX(-50%) scale(1); }
  50%      { opacity: 1;   transform: translateX(-50%) scale(1.15); }
`

const wingFlap = keyframes`
  0%, 100% { transform: scaleX(1) rotate(0deg); }
  25%      { transform: scaleX(1.15) rotate(-5deg); }
  75%      { transform: scaleX(0.9) rotate(5deg); }
`

const wingFlapRight = keyframes`
  0%, 100% { transform: scaleX(-1) rotate(0deg); }
  25%      { transform: scaleX(-1.15) rotate(5deg); }
  75%      { transform: scaleX(-0.9) rotate(-5deg); }
`

const bubblePop = keyframes`
  0%   { transform: scale(0) translateY(0); opacity: 0; }
  60%  { transform: scale(1.1) translateY(-4px); opacity: 1; }
  80%  { transform: scale(0.95) translateY(0); opacity: 1; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
`

// ── パチンコ確変演出 ──────────────────────────────────────────

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return reduced
}

const rainbowCycle = keyframes`
  0%   { background-position: 0% 50%; }
  50%  { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const kakuhenFadeIn = keyframes`
  0%   { opacity: 0; }
  100% { opacity: 1; }
`

const kakuhenTextZoom = keyframes`
  0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
  40%  { transform: scale(1.4) rotate(5deg); opacity: 1; }
  60%  { transform: scale(0.9) rotate(-2deg); opacity: 1; }
  75%  { transform: scale(1.1) rotate(1deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
`

const kakuhenSubText = keyframes`
  0%   { transform: translateY(40px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
`

const kakuhenStar = keyframes`
  0%   { transform: rotate(0deg) scale(0); opacity: 0; }
  30%  { transform: rotate(180deg) scale(1.3); opacity: 1; }
  100% { transform: rotate(360deg) scale(1); opacity: 0.8; }
`

const kakuhenSlotSpin = keyframes`
  0%   { transform: translateY(-200%); }
  80%  { transform: translateY(10%); }
  90%  { transform: translateY(-5%); }
  100% { transform: translateY(0); }
`

const kakuhenShake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%      { transform: translateX(-4px) rotate(-0.5deg); }
  20%      { transform: translateX(4px) rotate(0.5deg); }
  30%      { transform: translateX(-3px); }
  40%      { transform: translateX(3px); }
  50%      { transform: translateX(-2px); }
  60%      { transform: translateX(2px); }
  70%      { transform: translateX(-1px); }
  80%      { transform: translateX(1px); }
`

const KAKUHEN_STARS = Array.from({ length: 12 }, (_, i) => ({
  angle: i * 30,
  distance: 80 + Math.random() * 120,
  size: 20 + Math.random() * 30,
  delay: i * 0.15,
}))

const KAKUHEN_SOUND = import.meta.env.VITE_KAKUHEN_SOUND || ''
const KAKUHEN_SOUND_CREDIT = import.meta.env.VITE_KAKUHEN_SOUND_CREDIT || ''

function KakuhenOverlay({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState(0) // 0=flash, 1=text, 2=slot
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    // 確変サウンド再生
    if (KAKUHEN_SOUND) {
      const audio = new Audio(KAKUHEN_SOUND)
      audio.volume = 0.8
      audio.play().catch(() => {})
      audioRef.current = audio
    }

    const t1 = setTimeout(() => setPhase(1), reducedMotion ? 500 : 1500)
    const t2 = setTimeout(() => setPhase(2), reducedMotion ? 1500 : 4000)
    const t3 = setTimeout(() => onClose(), reducedMotion ? 5000 : 10000)
    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [onClose, reducedMotion])

  return (
    <Box
      onClick={onClose}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        animation: reducedMotion ? 'none' : `${kakuhenShake} 0.6s ease-in-out 1`,
      }}
    >
      {/* レインボー背景（reduced-motion時は静的グラデーション） */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(270deg, #ff0000, #ff8800, #ffff00, #00ff00, #0088ff, #4400ff, #ff00ff, #ff0000)',
          backgroundSize: '600% 600%',
          animation: reducedMotion ? 'none' : `${rainbowCycle} 8s ease infinite`,
          backgroundPosition: reducedMotion ? '50% 50%' : undefined,
          opacity: reducedMotion ? 0.6 : 0.7,
        }}
      />

      {/* 放射状の星（reduced-motion時はフェードインのみ） */}
      {phase >= 1 && KAKUHEN_STARS.map((star, i) => {
        const x = Math.cos((star.angle * Math.PI) / 180) * star.distance
        const y = Math.sin((star.angle * Math.PI) / 180) * star.distance
        return (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              width: star.size,
              height: star.size,
              fontSize: star.size,
              lineHeight: 1,
              animation: reducedMotion
                ? `${kakuhenFadeIn} 0.5s ease ${star.delay}s both`
                : `${kakuhenStar} 1s ease ${star.delay}s both`,
              zIndex: 2,
              pointerEvents: 'none',
            }}
          >
            ✦
          </Box>
        )
      })}

      {/* メインテキスト */}
      {phase >= 1 && (
        <Box sx={{ position: 'relative', zIndex: 3, textAlign: 'center' }}>
          <Typography
            sx={{
              fontSize: { xs: '3rem', md: '5rem' },
              fontWeight: 900,
              color: 'white',
              textShadow: '0 0 20px rgba(255,0,0,1), 0 0 40px rgba(255,200,0,0.8), 0 4px 0 #b00, 0 8px 0 #800',
              letterSpacing: 8,
              animation: reducedMotion
                ? `${kakuhenFadeIn} 0.5s ease both`
                : `${kakuhenTextZoom} 0.7s cubic-bezier(0.18, 1.2, 0.5, 1) both`,
              WebkitTextStroke: '2px #ff0',
            }}
          >
            確変突入！！
          </Typography>
        </Box>
      )}

      {/* スロット風テキスト */}
      {phase >= 2 && (
        <Box sx={{ position: 'relative', zIndex: 3, mt: 2, overflow: 'hidden' }}>
          <Box
            sx={{
              display: 'flex',
              gap: { xs: 1, md: 2 },
              justifyContent: 'center',
            }}
          >
            {['7', '7', '7'].map((n, i) => (
              <Box
                key={i}
                sx={{
                  width: { xs: 60, md: 90 },
                  height: { xs: 80, md: 110 },
                  bgcolor: 'rgba(0,0,0,0.7)',
                  border: '3px solid gold',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  boxShadow: '0 0 20px rgba(255,215,0,0.6), inset 0 0 15px rgba(255,215,0,0.2)',
                }}
              >
                <Typography
                  sx={{
                    fontSize: { xs: '3rem', md: '4.5rem' },
                    fontWeight: 900,
                    background: 'linear-gradient(180deg, #FFD700, #FF4500, #FFD700)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    animation: reducedMotion
                      ? `${kakuhenFadeIn} 0.5s ease ${0.3 + i * 0.3}s both`
                      : `${kakuhenSlotSpin} ${0.5 + i * 0.25}s cubic-bezier(0.22, 1, 0.36, 1) ${0.3 + i * 0.3}s both`,
                    textShadow: 'none',
                    filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.8))',
                  }}
                >
                  {n}
                </Typography>
              </Box>
            ))}
          </Box>

          <Typography
            sx={{
              mt: 2,
              fontSize: { xs: '1rem', md: '1.3rem' },
              fontWeight: 700,
              color: 'gold',
              textShadow: '0 0 10px rgba(255,215,0,0.8)',
              textAlign: 'center',
              animation: reducedMotion
                ? `${kakuhenFadeIn} 0.5s ease 1s both`
                : `${kakuhenSubText} 0.5s ease 2s both`,
            }}
          >
            ＼ 節約チャンス到来！！ ／
          </Typography>
        </Box>
      )}

      {/* お金の天使（左） */}
      {phase >= 1 && (
        <Box
          sx={{
            position: 'absolute',
            left: { xs: 10, md: 60 },
            bottom: { xs: 20, md: 40 },
            animation: reducedMotion
              ? `${kakuhenFadeIn} 0.5s ease both`
              : `${angelFloat} 3s ease-in-out infinite`,
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -12,
              left: '50%',
              width: 30,
              height: 10,
              borderRadius: '50%',
              border: '2px solid rgba(255,223,100,0.8)',
              animation: reducedMotion ? 'none' : `${haloGlow} 2s ease-in-out infinite`,
            }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ mr: 0.5 }}>
              <Box component="span" sx={{ fontSize: '1.8rem', display: 'inline-block', transform: 'scaleX(-1)', animation: reducedMotion ? 'none' : `${wingFlapRight} 1.2s ease-in-out infinite` }}>
                🪽
              </Box>
            </Box>
            <Box sx={{ fontSize: '2.8rem', lineHeight: 1 }}>💰</Box>
            <Box sx={{ ml: 0.5 }}>
              <Box component="span" sx={{ fontSize: '1.8rem', display: 'inline-block', animation: reducedMotion ? 'none' : `${wingFlap} 1.2s ease-in-out 0.6s infinite` }}>
                🪽
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* お金の天使（右） */}
      {phase >= 1 && (
        <Box
          sx={{
            position: 'absolute',
            right: { xs: 10, md: 60 },
            bottom: { xs: 20, md: 40 },
            animation: reducedMotion
              ? `${kakuhenFadeIn} 0.5s ease 0.3s both`
              : `${angelFloat} 3s ease-in-out 0.5s infinite`,
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -12,
              left: '50%',
              width: 30,
              height: 10,
              borderRadius: '50%',
              border: '2px solid rgba(255,223,100,0.8)',
              animation: reducedMotion ? 'none' : `${haloGlow} 2s ease-in-out 0.5s infinite`,
            }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ mr: 0.5 }}>
              <Box component="span" sx={{ fontSize: '1.8rem', display: 'inline-block', transform: 'scaleX(-1)', animation: reducedMotion ? 'none' : `${wingFlapRight} 1.2s ease-in-out infinite` }}>
                🪽
              </Box>
            </Box>
            <Box sx={{ fontSize: '2.8rem', lineHeight: 1 }}>💰</Box>
            <Box sx={{ ml: 0.5 }}>
              <Box component="span" sx={{ fontSize: '1.8rem', display: 'inline-block', animation: reducedMotion ? 'none' : `${wingFlap} 1.2s ease-in-out 0.6s infinite` }}>
                🪽
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* SE出典表記 */}
      {KAKUHEN_SOUND_CREDIT && (
        <Typography
          sx={{
            position: 'absolute',
            bottom: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            color: 'white',
            fontSize: '0.85rem',
            whiteSpace: 'nowrap',
            zIndex: 5,
            pointerEvents: 'none',
          }}
        >
          {KAKUHEN_SOUND_CREDIT}
        </Typography>
      )}
    </Box>
  )
}
// ── スクロール検出フック ───────────────────────────────────────

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

// ── データ ────────────────────────────────────────────────────

const features = [
  {
    icon: <Inventory2Icon sx={{ fontSize: 48 }} />,
    color: '#1976d2',
    bg: '#e3f2fd',
    title: '在庫をリアルタイム共有',
    description: '家族やグループメンバーと在庫情報をリアルタイムで共有。誰でも最新の在庫状況を確認できます。',
  },
  {
    icon: <BlockIcon sx={{ fontSize: 48 }} />,
    color: '#d32f2f',
    bg: '#ffebee',
    title: '二重買いを防止',
    description: '買い物前にアプリで在庫チェック。「また買ってきちゃった！」をなくします。',
  },
  {
    icon: <ReceiptLongIcon sx={{ fontSize: 48 }} />,
    color: '#2e7d32',
    bg: '#e8f5e9',
    title: '家計簿を自動管理',
    description: '在庫の消費量をもとに家計簿を自動生成。支出の把握が簡単になります。',
  },
]

const steps = [
  { number: '01', title: 'アカウント作成', description: '無料で今すぐ登録できます' },
  { number: '02', title: 'グループ作成', description: '家族や友人を招待コードで招待' },
  { number: '03', title: '在庫を登録', description: '商品名を入力して在庫を追加' },
  { number: '04', title: '共有・管理', description: 'みんなでリアルタイムに確認' },
]

// ── 背景フローティング通貨 ────────────────────────────────────

const BG_SYMBOLS = [
  { char: '¥', left: '5%',  size: '1.4rem', dur: '14s', delay: '0s' },
  { char: '$', left: '12%', size: '2rem',   dur: '18s', delay: '3s' },
  { char: '€', left: '22%', size: '1.2rem', dur: '12s', delay: '6s' },
  { char: '¥', left: '33%', size: '1.8rem', dur: '16s', delay: '1s' },
  { char: '$', left: '45%', size: '1rem',   dur: '20s', delay: '8s' },
  { char: '€', left: '55%', size: '2.2rem', dur: '13s', delay: '4s' },
  { char: '¥', left: '65%', size: '1.5rem', dur: '17s', delay: '2s' },
  { char: '$', left: '75%', size: '1.1rem', dur: '11s', delay: '7s' },
  { char: '€', left: '84%', size: '1.9rem', dur: '15s', delay: '5s' },
  { char: '¥', left: '92%', size: '1.3rem', dur: '19s', delay: '9s' },
  { char: '$', left: '18%', size: '1.6rem', dur: '22s', delay: '11s' },
  { char: '€', left: '70%', size: '1.2rem', dur: '10s', delay: '13s' },
  { char: '¥', left: '38%', size: '1.7rem', dur: '15s', delay: '2.5s' },
  { char: '$', left: '88%', size: '1.8rem', dur: '16s', delay: '1.5s' },
]

function BackgroundSymbols() {
  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
      {BG_SYMBOLS.map((s, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            top: 0,
            left: s.left,
            fontSize: s.size,
            fontWeight: 900,
            color: 'rgba(255,255,255,0.75)',
            animation: `${fallDown} ${s.dur} linear ${s.delay} infinite backwards`,
            userSelect: 'none',
          }}
        >
          {s.char}
        </Box>
      ))}
    </Box>
  )
}

// ── 金が減るのを止めるアニメーション ─────────────────────────

function makeEscapeReturn(tx: number, ty: number) {
  return keyframes`
    0%, 90%, 100% { transform: translate(0, 0) scale(0); opacity: 0; }
    8%    { transform: translate(0, 0) scale(1); opacity: 1; }
    38%   { transform: translate(${tx}px, ${ty}px) scale(0.65); opacity: 0.55; }
    46%   { transform: translate(${tx * 0.78}px, ${ty * 0.78}px) scale(1.15); opacity: 1; }
    70%   { transform: translate(${tx * 0.08}px, ${ty * 0.08}px) scale(1); opacity: 1; }
    82%   { transform: translate(0, 0) scale(0.9); opacity: 0.6; }
  `
}

const PARTICLES = [
  { tx: 95,   ty: -55,  delay: '0s' },
  { tx: -90,  ty: -35,  delay: '0.45s' },
  { tx: 100,  ty: 35,   delay: '0.25s' },
  { tx: -85,  ty: 60,   delay: '0.75s' },
  { tx: 15,   ty: -100, delay: '1s' },
  { tx: -20,  ty: 95,   delay: '0.55s' },
  { tx: 75,   ty: 75,   delay: '0.15s' },
  { tx: -80,  ty: -70,  delay: '0.9s' },
]

function MoneyStopAnimation() {
  const [showBubble, setShowBubble] = useState(false)

  const handleAngelClick = () => {
    setShowBubble(true)
    setTimeout(() => setShowBubble(false), 2000)
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: 300,
        height: 400,
        mx: 'auto',
        my: 4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* お金の天使 */}
      <Box
        onClick={handleAngelClick}
        sx={{
          position: 'absolute',
          top: -10,
          right: 10,
          animation: `${angelFloat} 3s ease-in-out infinite`,
          zIndex: 3,
          pointerEvents: 'auto',
          userSelect: 'none',
          cursor: 'pointer',
        }}
      >
        {/* 吹き出し */}
        {showBubble && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 'calc(100% + 8px)',
              left: '50%',
              transform: 'translateX(-50%)',
              bgcolor: 'white',
              color: '#333',
              px: 1.5,
              py: 0.8,
              borderRadius: 2,
              fontWeight: 700,
              fontSize: '0.85rem',
              whiteSpace: 'nowrap',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              animation: `${bubblePop} 0.35s ease both`,
              '&::after': {
                content: '""',
                position: 'absolute',
                top: '100%',
                left: '50%',
                transform: 'translateX(-50%)',
                border: '6px solid transparent',
                borderTopColor: 'white',
              },
            }}
          >
            コケコッコー！
          </Box>
        )}
        {/* 光輪（ヘイロー） */}
        <Box
          sx={{
            position: 'absolute',
            top: -12,
            left: '50%',
            width: 30,
            height: 10,
            borderRadius: '50%',
            border: '2px solid rgba(255,223,100,0.8)',
            animation: `${haloGlow} 2s ease-in-out infinite`,
          }}
        />
        {/* 左翼・本体・右翼を横並び */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {/* 左翼（反転） */}
          <Box sx={{ mr: 1 }}>
            <Box component="span" sx={{ fontSize: '1.4rem', display: 'inline-block', transform: 'scaleX(-1)', animation: `${wingFlapRight} 1.2s ease-in-out infinite` }}>
              🪽
            </Box>
          </Box>
          {/* 本体 */}
          <Box sx={{ fontSize: '2.2rem', lineHeight: 1 }}>💰</Box>
          {/* 右翼 */}
          <Box sx={{ ml: 1 }}>
            <Box component="span" sx={{ fontSize: '1.4rem', display: 'inline-block', animation: `${wingFlap} 1.2s ease-in-out 0.6s infinite` }}>
              🪽
            </Box>
          </Box>
        </Box>
        {/* ラベル */}
        <Typography
          variant="caption"
          sx={{
            position: 'absolute',
            top: '50%',
            left: 'calc(100% + 6px)',
            transform: 'translateY(-50%)',
            color: 'rgba(255,255,255,0.8)',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            fontSize: '0.7rem',
          }}
        >
          ←お金の天使（？）
        </Typography>
      </Box>

      {/* バリアリング */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 200,
          height: 200,
          borderRadius: '50%',
          border: '2px dashed rgba(255,220,50,0.5)',
          animation: `${barrierPulse} 2s ease-in-out infinite`,
          pointerEvents: 'none',
        }}
      />

      {/* 中央コイン */}
      <Box
        sx={{
          width: 76,
          height: 76,
          borderRadius: '50%',
          background: 'linear-gradient(145deg, #FFD700, #FFA500)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.2rem',
          fontWeight: 900,
          color: '#7B5B00',
          animation: `${coinSpin3d} 3.5s linear infinite, ${centerGlow} 2s ease-in-out infinite`,
          zIndex: 2,
          perspective: 600,
          userSelect: 'none',
        }}
      >
        ¥
      </Box>

      {/* 逃走 → 帰還パーティクル */}
      {PARTICLES.map((p, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            fontSize: '1.1rem',
            fontWeight: 800,
            color: '#FFD700',
            textShadow: '0 0 6px rgba(255,215,0,0.8)',
            animation: `${makeEscapeReturn(p.tx, p.ty)} 2.8s ease-in-out ${p.delay} infinite`,
            zIndex: 1,
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          ¥
        </Box>
      ))}

      {/* ラベル */}
      <Typography
        variant="caption"
        sx={{
          position: 'absolute',
          bottom: 4,
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'rgba(255,255,255,0.7)',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          letterSpacing: 0.5,
        }}
      >
        無駄遣いをストップ！
      </Typography>
    </Box>
  )
}

// ── 波形 SVG ──────────────────────────────────────────────────

function WaveBottom({ fill }: { fill: string }) {
  return (
    <Box sx={{ display: 'block', lineHeight: 0, mt: '-2px', overflow: 'hidden' }}>
      <svg
        viewBox="0 0 1440 120"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', width: '100%', height: 'auto' }}
        preserveAspectRatio="none"
      >
        {/* アニメーション波 */}
        <defs>
          <style>{`
            @keyframes wave {
              0% { d: path('M0,60 Q360,30 720,60 T1440,60 L1440,120 L0,120 Z'); }
              50% { d: path('M0,70 Q360,40 720,70 T1440,70 L1440,120 L0,120 Z'); }
              100% { d: path('M0,60 Q360,30 720,60 T1440,60 L1440,120 L0,120 Z'); }
            }
            .wave-path {
              animation: wave 4s ease-in-out infinite;
            }
          `}</style>
        </defs>

        {/* メイン波 */}
        <path
          className="wave-path"
          d="M0,60 Q360,30 720,60 T1440,60 L1440,120 L0,120 Z"
          fill={fill}
          opacity="0.8"
        />

        {/* サブ波（奥行き効果） */}
        <path
          d="M0,70 Q360,50 720,70 T1440,70 L1440,120 L0,120 Z"
          fill={fill}
          opacity="0.4"
          style={{
            animation: `${wave} 5s ease-in-out infinite`,
          }}
        />
      </svg>
    </Box>
  )
}

// ── メインコンポーネント ──────────────────────────────────────

export function LandingPage() {
  const [featuresRef, featuresInView] = useInView()
  const [stepsRef, stepsInView] = useInView()
  const [ctaRef, ctaInView] = useInView()
  const [kakuhen, setKakuhen] = useState(false)
  const [kakuhenWarning, setKakuhenWarning] = useState(false)
  const closeKakuhen = useCallback(() => setKakuhen(false), [])

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', overflowX: 'hidden' }}>

      {/* 確変警告ダイアログ */}
      <Dialog open={kakuhenWarning} onClose={() => setKakuhenWarning(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          光の点滅に関する警告
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            この演出には画面全体の色変化やアニメーションが含まれます。
            光過敏性てんかんなど、光の刺激に敏感な方はご注意ください。
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setKakuhenWarning(false)} color="inherit">
            やめる
          </Button>
          <Button
            onClick={() => {
              setKakuhenWarning(false)
              setKakuhen(true)
            }}
            variant="contained"
            color="warning"
          >
            再生する
          </Button>
        </DialogActions>
      </Dialog>

      {/* 確変オーバーレイ */}
      {kakuhen && <KakuhenOverlay onClose={closeKakuhen} />}

      {/* ── ヘッダー ──────────────────────── */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          borderBottom: '1px solid',
          borderColor: 'divider',
          px: { xs: 2, md: 4 },
          py: 1.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: 'rgba(255,255,255,0.88)',
          backdropFilter: 'blur(14px)',
          animation: `${fadeUp} 0.5s ease both`,
        }}
      >
        <Box component="img" src="/orekinketsu-black-touka.png" alt="俺金欠" sx={{ height: 40, width: 'auto' }} />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button component={RouterLink} to="/login" variant="outlined" size="small">
            ログイン
          </Button>
          <Button component={RouterLink} to="/register" variant="contained" size="small">
            無料登録
          </Button>
        </Box>
      </Box>

      {/* ── ヒーローセクション ────────────── */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(-45deg, #1565c0, #1976d2, #6a1b9a, #ab47bc)',
          backgroundSize: '400% 400%',
          animation: `${gradientMove} 9s ease infinite`,
          color: 'white',
          pt: { xs: 7, md: 10 },
          pb: 0,
          textAlign: 'center',
          px: 0,
        }}
      >
        <BackgroundSymbols />
        {/* 浮遊ブロブ */}
        {[
          { size: 340, top: '-12%', left: '-10%', delay: '0s', dur: '6s' },
          { size: 260, top: '55%', left: '72%', delay: '2s', dur: '8s' },
          { size: 190, top: '25%', left: '82%', delay: '1s', dur: '7s' },
          { size: 150, top: '75%', left: '4%', delay: '3.5s', dur: '5.5s' },
        ].map((b, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: b.size,
              height: b.size,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.07)',
              top: b.top,
              left: b.left,
              filter: 'blur(64px)',
              animation: `${floatY} ${b.dur} ease-in-out ${b.delay} infinite`,
              pointerEvents: 'none',
            }}
          />
        ))}

        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          {/* デカロゴ */}
          <Box
            component="img"
            src="/orekinketsu-white-touka.png"
            alt="俺金欠"
            onClick={() => setKakuhenWarning(true)}
            sx={{
              height: { xs: 140, md: 200 },
              width: 'auto',
              display: 'block',
              mx: 'auto',
              mb: 3,
              cursor: 'pointer',
              animation: `${fadeUp} 0.6s ease both, ${coinSpin3d} 6s linear 0.6s infinite`,
            }}
          />

          {/* バッジ */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.8,
              bgcolor: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 99,
              px: 2,
              py: 0.6,
              mb: 3,
              animation: `${fadeUp} 0.6s ease both`,
            }}
          >
            <GroupsIcon sx={{ fontSize: 16, opacity: 0.9 }} />
            <Typography variant="caption" fontWeight={600} letterSpacing={0.5}>
              家族・グループで使う在庫管理アプリ
            </Typography>
          </Box>

          <Typography
            variant="h2"
            fontWeight={800}
            sx={{
              mb: 3,
              fontSize: { xs: '2.1rem', sm: '2.9rem', md: '3.9rem' },
              lineHeight: 1.2,
              animation: `${fadeUp} 0.7s ease 0.1s both`,
            }}
          >
            家族の買い物を、
            <br />
            もっとスマートに
          </Typography>

          <Typography
            variant="h6"
            sx={{
              mb: 6,
              opacity: 0.88,
              fontWeight: 400,
              lineHeight: 1.9,
              fontSize: { xs: '1rem', md: '1.2rem' },
              animation: `${fadeUp} 0.7s ease 0.22s both`,
            }}
          >
            俺金欠 は家族やグループで在庫を共有して、
            <br />
            ムダな二重買いをなくすアプリです
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 2,
              justifyContent: 'center',
              flexWrap: 'wrap',
              animation: `${fadeUp} 0.7s ease 0.34s both`,
            }}
          >
            {/* 主 CTA ボタン（shimmer + pulse） */}
            <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: 99 }}>
              <Button
                component={RouterLink}
                to="/register"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{
                  bgcolor: 'white',
                  color: 'white',
                  px: 4,
                  py: 1.6,
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  animation: `${pulseShadow} 2.6s ease-in-out infinite`,
                  '&:hover': {
                    bgcolor: 'grey.100',
                    transform: 'translateY(-2px)',
                    transition: 'transform 0.2s',
                  },
                  // shimmer overlay
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: '-100%',
                    width: '60%',
                    height: '100%',
                    background: 'linear-gradient(120deg, transparent, rgba(255,255,255,0.55), transparent)',
                    animation: `${shimmer} 3s ease-in-out 1.5s infinite`,
                  },
                }}
              >
                無料で始める
              </Button>
            </Box>

            <Button
              component={RouterLink}
              to="/login"
              variant="outlined"
              size="large"
              sx={{
                borderColor: 'rgba(255,255,255,0.65)',
                color: 'white',
                px: 4,
                py: 1.6,
                fontSize: '1.05rem',
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.12)',
                  transform: 'translateY(-2px)',
                  transition: 'transform 0.2s',
                },
              }}
            >
              ログイン
            </Button>
          </Box>

          {/* 金が減るのを止めるアニメーション */}
          <MoneyStopAnimation />

          {/* モックUI イメージ（シンプルな装飾ブロック） */}
          <Box
            sx={{
              mt: 8,
              mx: 'auto',
              maxWidth: 520,
              bgcolor: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.25)',
              borderRadius: 4,
              p: 2.5,
              backdropFilter: 'blur(8px)',
              animation: `${fadeUp} 0.8s ease 0.45s both`,
            }}
          >
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              {['#ff5f57', '#febc2e', '#28c840'].map(c => (
                <Box key={c} sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: c }} />
              ))}
            </Box>
            {/* 在庫カード風ダミー */}
            {[
              { name: 'ティッシュペーパー', stock: 3, color: '#4fc3f7' },
              { name: 'シャンプー', stock: 1, color: '#f48fb1' },
              { name: 'トイレットペーパー', stock: 5, color: '#a5d6a7' },
            ].map((item) => (
              <Box
                key={item.name}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  bgcolor: 'rgba(255,255,255,0.1)',
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  mb: 1,
                }}
              >
                <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {Array.from({ length: Math.min(item.stock, 5) }).map((_, j) => (
                    <Box key={j} sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
                  ))}
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>{item.stock}個</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Container>

        {/* 波形区切り */}
        <WaveBottom fill="#f5f5f5" />
      </Box>

      {/* ── 共感訴求セクション ────────────── */}
      <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: 'background.default' }}>
        <Container maxWidth="sm">
          <Typography
            variant="h5"
            fontWeight={700}
            textAlign="center"
            sx={{ mb: 4, lineHeight: 1.7 }}
          >
            家族で同じもの、<br />気づかず買っちゃったこと<br />ありませんか…？
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 5 }}>
            {[
              { emoji: '🛒', text: 'パパが帰り道にシャンプー買ったのに、ママも買ってた' },
              { emoji: '📦', text: 'ティッシュが押し入れに5箱も眠ってた…' },
              { emoji: '💸', text: '「まだあると思ってた」が積み重なって出費がかさむ' },
            ].map(({ emoji, text }) => (
              <Paper
                key={text}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  px: 3,
                  py: 2,
                  borderRadius: 3,
                  boxShadow: 1,
                }}
              >
                <Typography fontSize="1.6rem">{emoji}</Typography>
                <Typography variant="body1" color="text.secondary">{text}</Typography>
              </Paper>
            ))}
          </Box>

          <Typography
            variant="h6"
            fontWeight={700}
            textAlign="center"
            color="primary"
            sx={{ lineHeight: 1.8 }}
          >
            そのムダ、<strong>俺金欠</strong>が解決します。<br />
            <Typography component="span" variant="body1" color="text.secondary" fontWeight={400}>
              在庫をリアルタイム共有して、二重買いゼロへ。
            </Typography>
          </Typography>
        </Container>
      </Box>

      {/* ── 特徴セクション ────────────────── */}
      <Box sx={{ pt: 0, pb: { xs: 8, md: 12 }, bgcolor: 'background.default' }}>
        <Container maxWidth="lg">
          <Typography variant="h4" fontWeight={700} textAlign="center" sx={{ mb: 1.5 }}>
            俺金欠 でできること
          </Typography>
          <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 7 }}>
            シンプルな操作で、家族の在庫管理をスマートに
          </Typography>

          <Box ref={featuresRef}>
            <Grid container spacing={3}>
              {features.map((feature, i) => (
                <Grid size={{ xs: 12, sm: 6, md: 3 }} key={feature.title}>
                  <Paper
                    sx={{
                      p: 4,
                      textAlign: 'center',
                      height: '100%',
                      // スクロール時フェードイン
                      opacity: featuresInView ? 1 : 0,
                      animation: featuresInView
                        ? `${fadeUp} 0.65s ease ${i * 0.13}s both`
                        : 'none',
                      // ホバー
                      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: 8,
                        '& .icon-box': {
                          animation: `${spinOnce} 0.55s ease`,
                        },
                      },
                    }}
                  >
                    <Box
                      className="icon-box"
                      sx={{
                        mb: 2.5,
                        width: 76,
                        height: 76,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: feature.bg,
                        color: feature.color,
                        mx: 'auto',
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" lineHeight={1.85}>
                      {feature.description}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* 波形区切り（白→グレー） */}
      <Box sx={{ bgcolor: 'background.default' }}>
        <Box sx={{ bgcolor: 'white', borderRadius: '50% 50% 0 0 / 30px 30px 0 0', height: 40 }} />
      </Box>

      {/* ── 使い方セクション ──────────────── */}
      <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: 'white' }}>
        <Container maxWidth="md">
          <Typography variant="h4" fontWeight={700} textAlign="center" sx={{ mb: 1.5 }}>
            使い方はかんたん 4ステップ
          </Typography>
          <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 8 }}>
            アカウント作成から在庫共有まで、すぐに始められます
          </Typography>

          <Box ref={stepsRef}>
            <Grid container spacing={4}>
              {steps.map((step, i) => (
                <Grid size={{ xs: 12, sm: 6 }} key={step.number}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 3,
                      opacity: stepsInView ? 1 : 0,
                      animation: stepsInView
                        ? `${fadeUp} 0.6s ease ${i * 0.15}s both`
                        : 'none',
                    }}
                  >
                    {/* ripple 付きバッジ */}
                    <Box sx={{ position: 'relative', flexShrink: 0, width: 56, height: 56 }}>
                      {/* ripple リング */}
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #1976d2, #9c27b0)',
                          opacity: stepsInView ? 0.6 : 0,
                          animation: stepsInView
                            ? `${ripple} 2.2s ease-out ${i * 0.4 + 0.6}s infinite`
                            : 'none',
                        }}
                      />
                      {/* バッジ本体 */}
                      <Box
                        sx={{
                          position: 'relative',
                          width: 56,
                          height: 56,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #1976d2, #9c27b0)',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                        }}
                      >
                        {step.number}
                      </Box>
                    </Box>

                    <Box>
                      <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>
                        {step.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {step.description}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* ── CTA セクション ────────────────── */}
      <Box
        ref={ctaRef}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          py: { xs: 10, md: 14 },
          background: 'linear-gradient(-45deg, #1565c0, #1976d2, #6a1b9a, #ab47bc)',
          backgroundSize: '400% 400%',
          animation: `${gradientMove} 9s ease infinite`,
          color: 'white',
          textAlign: 'center',
          px: 3,
        }}
      >
        {/* 背景ブロブ */}
        <Box
          sx={{
            position: 'absolute',
            width: 420,
            height: 420,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.06)',
            top: '-20%',
            right: '-8%',
            filter: 'blur(70px)',
            animation: `${floatY} 7s ease-in-out infinite`,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 280,
            height: 280,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.05)',
            bottom: '-15%',
            left: '-5%',
            filter: 'blur(60px)',
            animation: `${floatY} 9s ease-in-out 2s infinite`,
          }}
        />

        <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              mb: 2,
              opacity: ctaInView ? 1 : 0,
              animation: ctaInView ? `${fadeUp} 0.65s ease both` : 'none',
            }}
          >
            今すぐ無料で始めよう
          </Typography>
          <Typography
            variant="body1"
            sx={{
              mb: 5,
              lineHeight: 1.85,
              opacity: ctaInView ? 0.9 : 0,
              animation: ctaInView ? `${fadeUp} 0.65s ease 0.1s both` : 'none',
            }}
          >
            登録は無料。クレジットカード不要です。
            <br />
            家族の買い物をもっとスマートに。
          </Typography>

          <Box
            sx={{
              opacity: ctaInView ? 1 : 0,
              animation: ctaInView ? `${fadeUp} 0.65s ease 0.2s both` : 'none',
              display: 'inline-block',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 99,
            }}
          >
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{
                bgcolor: 'white',
                color: 'white',
                px: 5,
                py: 1.6,
                fontSize: '1.05rem',
                fontWeight: 700,
                animation: `${pulseShadow} 2.6s ease-in-out infinite`,
                '&:hover': {
                  bgcolor: 'grey.100',
                  transform: 'translateY(-2px)',
                  transition: 'transform 0.2s',
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: '-100%',
                  width: '60%',
                  height: '100%',
                  background: 'linear-gradient(120deg, transparent, rgba(255,255,255,0.5), transparent)',
                  animation: `${shimmer} 3s ease-in-out 1s infinite`,
                },
              }}
            >
              無料で始める
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ── フッター ──────────────────────── */}
      <Box sx={{ py: 3, textAlign: 'center', bgcolor: 'grey.900', color: 'grey.500' }}>
        <Typography variant="body2" sx={{ mb: 1 }}>© 2026 俺金欠. All rights reserved.</Typography>
        <Typography variant="caption">
          <RouterLink to="/terms" style={{ color: 'inherit' }}>利用規約</RouterLink>
          {' · '}
          <RouterLink to="/privacy" style={{ color: 'inherit' }}>プライバシーポリシー</RouterLink>
          {' · '}
          <a
            href="https://www.gnu.org/licenses/agpl-3.0.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'inherit' }}
          >
            AGPL-3.0
          </a>
        </Typography>
      </Box>
    </Box>
  )
}
