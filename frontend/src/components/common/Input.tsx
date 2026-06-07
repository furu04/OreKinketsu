import TextField, { TextFieldProps } from '@mui/material/TextField'

interface InputProps extends Omit<TextFieldProps, 'error'> {
  label?: string
  error?: string
}

export function Input({ label, error, ...props }: InputProps) {
  return (
    <TextField
      label={label}
      error={!!error}
      helperText={error}
      fullWidth
      variant="outlined"
      size="medium"
      {...props}
    />
  )
}
