import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import ImageNotSupportedIcon from '@mui/icons-material/ImageNotSupported'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import EditIcon from '@mui/icons-material/Edit'
import type { Stock } from '@/types'
import { getImageUrl } from '@/api/client'

function getStockColor(stock: Stock): { bar: string; bg: string; label: string } | null {
  const threshold = stock.low_stock_threshold > 0 ? stock.low_stock_threshold : 1;
  if (stock.quantity <= 0) return { bar: '#ef5350', bg: '#ffebee', label: '在庫切れ' }
  if (stock.quantity <= threshold) return { bar: '#ff9800', bg: '#fff3e0', label: '残りわずか' }
  return null
}

interface StockCardProps {
  stock: Stock
  groupId: string
  locationId: string
  onAdjust?: () => void
}

export function StockCard({ stock, groupId, locationId, onAdjust }: StockCardProps) {
  const navigate = useNavigate()
  const [imgError, setImgError] = useState(false)
  const imgSrc = getImageUrl(stock.user_uploaded_image_url || stock.product.image_url)
  const stockStatus = getStockColor(stock)
  const barWidth = Math.min((stock.quantity / 10) * 100, 100)
  const threshold = stock.low_stock_threshold > 0 ? stock.low_stock_threshold : 1;
  const barColor = stock.quantity <= 0 ? '#ef5350' : stock.quantity <= threshold ? '#ff9800' : '#66bb6a'

  // user_tags が JSON 文字列だった場合に安全に配列に変換
  const userTags =
    typeof stock.user_tags === 'string'
      ? (() => {
          try {
            const parsed = JSON.parse(stock.user_tags || '[]')
            return Array.isArray(parsed) ? parsed : []
          } catch {
            return []
          }
        })()
      : stock.user_tags || []

  const handleCardClick = () => {
    if (onAdjust) {
      onAdjust()
    }
  }

  return (
    <Card sx={{
      overflow: 'hidden',
      transition: 'all 0.2s ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: 4,
      },
    }}>
      <Box onClick={handleCardClick} sx={{ cursor: 'pointer' }}>
        {/* 在庫量バー */}
        <Box sx={{ height: 4, bgcolor: 'action.hover', position: 'relative' }}>
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              top: 0,
              height: '100%',
              width: `${barWidth}%`,
              bgcolor: barColor,
              borderRadius: '0 2px 2px 0',
              transition: 'width 0.6s ease',
            }}
          />
        </Box>
        <CardContent sx={{ display: 'flex', gap: 2 }}>
          {imgSrc && !imgError ? (
            <Box
              component="img"
              src={imgSrc}
              alt={stock.product.name}
              onError={() => setImgError(true)}
              sx={{
                width: 80, height: 80, objectFit: 'cover', borderRadius: 2, flexShrink: 0,
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              }}
            />
          ) : (
            <Box
              sx={{
                width: 80, height: 80, borderRadius: 2, flexShrink: 0,
                bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              aria-label="画像なし"
            >
              <ImageNotSupportedIcon sx={{ color: 'text.disabled' }} />
            </Box>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
              <Box sx={{ flex: 1 }}>
                <Tooltip title={stock.product.name} placement="top" enterDelay={500}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    {stock.product.name}
                  </Typography>
                </Tooltip>
              </Box>
              {onAdjust && (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    navigate(`/groups/${groupId}/locations/${locationId}/stocks/${stock.id}`)
                  }}
                  sx={{ mt: -0.5, mr: -1 }}
                  title="詳細を表示"
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Typography
                variant="body2"
                fontWeight={700}
                sx={{ color: barColor }}
              >
                {stock.quantity}個
              </Typography>
              {stockStatus && (
                <Chip
                  icon={<WarningAmberIcon sx={{ fontSize: '14px !important' }} />}
                  label={stockStatus.label}
                  size="small"
                  sx={{
                    bgcolor: stockStatus.bg,
                    color: stockStatus.bar,
                    border: 'none',
                    fontSize: '0.7rem',
                    height: 22,
                  }}
                />
              )}
            </Box>
            {userTags.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                {userTags.map((tag: string, index: number) => (
                  <Chip key={index} label={tag} size="small" variant="outlined" />
                ))}
              </Box>
            )}
          </Box>
        </CardContent>
      </Box>
    </Card>
  )
}
