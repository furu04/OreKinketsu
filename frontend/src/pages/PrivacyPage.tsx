import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'

export function PrivacyPage() {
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
          プライバシーポリシー
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          最終更新日：2026年3月21日
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Section title="1. 収集する情報">
          当サービスは以下の情報を収集します。
          <ul>
            <li>アカウント登録時に入力したメールアドレス・ユーザー名</li>
            <li>在庫情報・グループ情報など、ユーザーが入力したデータ</li>
            <li>サービス利用に関するログ情報</li>
          </ul>
        </Section>

        <Section title="2. 情報の利用目的">
          収集した情報は以下の目的で利用します。
          <ul>
            <li>サービスの提供・運営</li>
            <li>ユーザー認証・アカウント管理</li>
            <li>サービス品質の向上</li>
            <li>お問い合わせへの対応</li>
          </ul>
        </Section>

        <Section title="3. 情報の第三者提供">
          法令に基づく場合を除き、ユーザーの同意なく第三者に個人情報を提供することはありません。
        </Section>

        <Section title="4. データの保管・削除">
          ユーザーデータはサービス運営に必要な期間保管されます。
          本サービスは2026年5月末日をもって運用を終了する可能性があり、その際にはすべてのユーザーデータが削除されます。
          重要なデータは必ずご自身でバックアップを取ってください。
        </Section>

        <Section title="5. セキュリティ">
          当サービスはユーザー情報の保護に努めますが、インターネット上での完全なセキュリティを保証するものではありません。
        </Section>

        <Section title="6. Cookieの使用">
          当サービスはセッション管理のためにCookieおよびローカルストレージを使用します。
        </Section>

        <Section title="7. ポリシーの変更">
          本ポリシーは予告なく変更されることがあります。重要な変更がある場合は可能な限りお知らせします。
        </Section>

        <Section title="8. お問い合わせ">
          本ポリシーに関するご質問は、GitHubリポジトリのIssueよりお問い合わせください。
        </Section>

        <Divider sx={{ mt: 4, mb: 3 }} />
        <Typography variant="body2" color="text.secondary" textAlign="center">
          <RouterLink to="/terms" style={{ color: 'inherit' }}>利用規約</RouterLink>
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
