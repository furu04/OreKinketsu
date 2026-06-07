package service

import (
	"ore-kinketsu-backend/internal/repository"
)

// ExpenseService handles expense aggregation.
type ExpenseService struct {
	expenseRepo *repository.ExpenseRepository
}

// NewExpenseService creates a new ExpenseService.
func NewExpenseService(expenseRepo *repository.ExpenseRepository) *ExpenseService {
	return &ExpenseService{expenseRepo: expenseRepo}
}

// MonthlySummary returns monthly expense summary for a group.
func (s *ExpenseService) MonthlySummary(groupID string, year, month int) ([]repository.ExpenseSummary, error) {
	return s.expenseRepo.MonthlySummary(groupID, year, month)
}

// ByCategory returns expenses grouped by category.
func (s *ExpenseService) ByCategory(groupID string, year, month int) ([]repository.ExpenseSummary, error) {
	return s.expenseRepo.ByCategory(groupID, year, month)
}

// ByUser returns expenses grouped by user.
func (s *ExpenseService) ByUser(groupID string, year, month int) ([]repository.ExpenseSummary, error) {
	return s.expenseRepo.ByUser(groupID, year, month)
}
