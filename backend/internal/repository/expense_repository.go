package repository

import (
	"gorm.io/gorm"
)

// ExpenseSummary represents aggregated expense data.
type ExpenseSummary struct {
	Year     int    `json:"year"`
	Month    int    `json:"month"`
	Total    int64  `json:"total"`
	Category string `json:"category,omitempty"`
	UserID   string `json:"user_id,omitempty"`
	UserName string `json:"user_name,omitempty"`
}

// ExpenseRepository handles expense aggregation queries.
type ExpenseRepository struct {
	db *gorm.DB
}

// NewExpenseRepository creates a new ExpenseRepository.
func NewExpenseRepository(db *gorm.DB) *ExpenseRepository {
	return &ExpenseRepository{db: db}
}

// MonthlySummary returns monthly total expenses for a group.
func (r *ExpenseRepository) MonthlySummary(groupID string, year, month int) ([]ExpenseSummary, error) {
	var results []ExpenseSummary

	query := `
		SELECT
			EXTRACT(YEAR FROM sh.created_at) as year,
			EXTRACT(MONTH FROM sh.created_at) as month,
			COALESCE(SUM(sh.price * sh.quantity), 0) as total
		FROM stock_histories sh
		JOIN stocks s ON s.id = sh.stock_id
		JOIN storage_locations sl ON sl.id = s.storage_location_id
		WHERE sl.group_id = ?
		  AND sh.action = 'purchase'
		  AND sh.price IS NOT NULL
	`
	args := []interface{}{groupID}

	if year > 0 {
		query += " AND EXTRACT(YEAR FROM sh.created_at) = ?"
		args = append(args, year)
	}
	if month > 0 {
		query += " AND EXTRACT(MONTH FROM sh.created_at) = ?"
		args = append(args, month)
	}

	query += " GROUP BY year, month ORDER BY year DESC, month DESC"

	err := r.db.Raw(query, args...).Scan(&results).Error
	return results, err
}

// ByCategory returns expenses grouped by category for a group.
func (r *ExpenseRepository) ByCategory(groupID string, year, month int) ([]ExpenseSummary, error) {
	var results []ExpenseSummary

	query := `
		SELECT
			EXTRACT(YEAR FROM sh.created_at) as year,
			EXTRACT(MONTH FROM sh.created_at) as month,
			COALESCE(c.name, '未分類') as category,
			COALESCE(SUM(sh.price * sh.quantity), 0) as total
		FROM stock_histories sh
		JOIN stocks s ON s.id = sh.stock_id
		JOIN storage_locations sl ON sl.id = s.storage_location_id
		JOIN products p ON p.id = s.product_id
		LEFT JOIN categories c ON c.id = p.category_id
		WHERE sl.group_id = ?
		  AND sh.action = 'purchase'
		  AND sh.price IS NOT NULL
	`
	args := []interface{}{groupID}

	if year > 0 {
		query += " AND EXTRACT(YEAR FROM sh.created_at) = ?"
		args = append(args, year)
	}
	if month > 0 {
		query += " AND EXTRACT(MONTH FROM sh.created_at) = ?"
		args = append(args, month)
	}

	query += " GROUP BY year, month, category ORDER BY total DESC"

	err := r.db.Raw(query, args...).Scan(&results).Error
	return results, err
}

// ByUser returns expenses grouped by user for a group.
func (r *ExpenseRepository) ByUser(groupID string, year, month int) ([]ExpenseSummary, error) {
	var results []ExpenseSummary

	query := `
		SELECT
			EXTRACT(YEAR FROM sh.created_at) as year,
			EXTRACT(MONTH FROM sh.created_at) as month,
			sh.user_id,
			u.display_name as user_name,
			COALESCE(SUM(sh.price * sh.quantity), 0) as total
		FROM stock_histories sh
		JOIN stocks s ON s.id = sh.stock_id
		JOIN storage_locations sl ON sl.id = s.storage_location_id
		JOIN users u ON u.id = sh.user_id
		WHERE sl.group_id = ?
		  AND sh.action = 'purchase'
		  AND sh.price IS NOT NULL
	`
	args := []interface{}{groupID}

	if year > 0 {
		query += " AND EXTRACT(YEAR FROM sh.created_at) = ?"
		args = append(args, year)
	}
	if month > 0 {
		query += " AND EXTRACT(MONTH FROM sh.created_at) = ?"
		args = append(args, month)
	}

	query += " GROUP BY year, month, sh.user_id, user_name ORDER BY total DESC"

	err := r.db.Raw(query, args...).Scan(&results).Error
	return results, err
}
