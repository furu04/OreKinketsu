import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'

export function TermsPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 6 }}>
      <Container maxWidth="md">
        <Button
          component={RouterLink}
          to="/"
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 4 }}
        >
          トップに戻る
        </Button>

        <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
          利用規約
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          最終更新日：2026年3月21日
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Section title="第1条（適用）">
          本利用規約（以下「本規約」）は、本サービス（以下「当サービス」）の利用に関する条件を定めるものです。
          ユーザーは本規約に同意した上で当サービスを利用するものとします。
        </Section>

        <Section title="第2条（サービスの提供）">
          当サービスは、家族・グループ間での在庫管理を支援するウェブアプリケーションです。
          本サービスはハッカソンの成果物として開発されており、試験的に運用されています。
        </Section>

        <Section title="第3条（サービスの終了）">
          当サービスは2026年5月末日をもって運用を終了する可能性があります。
          サービス終了の際は、可能な限り事前にお知らせしますが、予告なく終了する場合があります。
          サービス終了に伴うデータの消失について、運営者は一切の責任を負いません。
          重要なデータは必ずご自身でバックアップを取ってください。
        </Section>

        <Section title="第4条（禁止事項）">
          ユーザーは以下の行為を行ってはなりません。
          <ul>
            <li>法令または公序良俗に違反する行為</li>
            <li>当サービスの運営を妨害する行為</li>
            <li>他のユーザーへの迷惑行為</li>
            <li>不正アクセスまたはその試み</li>
            <li>その他、運営者が不適切と判断する行為</li>
          </ul>
        </Section>

        <Section title="第5条（免責事項）">
          当サービスはAS-IS（現状のまま）で提供されます。
          運営者はサービスの継続性・正確性・完全性を保証せず、利用によって生じた損害について責任を負いません。
        </Section>

        <Section title="第6条（ライセンス）">
          本ソフトウェアはGNU Affero General Public License v3.0（AGPL-3.0）のもとで公開されています。
          ソースコードは公開リポジトリで確認できます。
        </Section>

        <Section title="第7条（規約の変更）">
          運営者は予告なく本規約を変更することがあります。変更後も当サービスを利用した場合、変更後の規約に同意したものとみなします。
        </Section>

        <Divider sx={{ mt: 4, mb: 3 }} />
        <Typography variant="body2" color="text.secondary" textAlign="center">
          <RouterLink to="/privacy" style={{ color: 'inherit' }}>プライバシーポリシー</RouterLink>
          も併せてご確認ください。
        </Typography>
      </Container>
    </Box>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      <Typography variant="body1" color="text.secondary" lineHeight={1.9}>
        {children}
      </Typography>
    </Box>
  )
}
