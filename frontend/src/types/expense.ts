export interface MonthlySummary {
  year: number
  month: number
  total: number
}

export interface CategoryExpense {
  category_id: string
  category_name: string
  amount: number
}

export interface UserExpense {
  user_id: string
  user_display_name: string
  amount: number
}

export interface ExpenseQuery {
  year?: number
  month?: number
  start_date?: string
  end_date?: string
}
