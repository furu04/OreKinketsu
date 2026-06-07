import MuiButton, { ButtonProps as MuiButtonProps } from '@mui/material/Button'

interface ButtonProps extends Omit<MuiButtonProps, 'variant'> {
  variant?: 'primary' | 'secondary' | 'danger'
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  children,
  ...props
}: ButtonProps) {
  const colorMap: Record<string, MuiButtonProps['color']> = {
    primary: 'primary',
    secondary: 'inherit',
    danger: 'error',
  }

  const muiVariant: MuiButtonProps['variant'] = variant === 'secondary' ? 'outlined' : 'contained'

  return (
    <MuiButton
      variant={muiVariant}
      color={colorMap[variant]}
      fullWidth={fullWidth}
      size="large"
      {...props}
    >
      {children}
    </MuiButton>
  )
}
