package handler

import (
	"net/http"
	"strconv"

	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// ExpenseHandler handles expense-related endpoints.
type ExpenseHandler struct {
	expenseService *service.ExpenseService
	groupService   *service.GroupService
}

// NewExpenseHandler creates a new ExpenseHandler.
func NewExpenseHandler(expenseService *service.ExpenseService, groupService *service.GroupService) *ExpenseHandler {
	return &ExpenseHandler{expenseService: expenseService, groupService: groupService}
}

// MonthlySummary returns monthly expense summary.
// GET /api/v1/groups/:gid/expenses/monthly?year=&month=
func (h *ExpenseHandler) MonthlySummary(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	year, _ := strconv.Atoi(c.Query("year"))
	month, _ := strconv.Atoi(c.Query("month"))

	summary, err := h.expenseService.MonthlySummary(groupID, year, month)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"summary": summary})
}

// ByCategory returns expenses by category.
// GET /api/v1/groups/:gid/expenses/by-category?year=&month=
func (h *ExpenseHandler) ByCategory(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	year, _ := strconv.Atoi(c.Query("year"))
	month, _ := strconv.Atoi(c.Query("month"))

	summary, err := h.expenseService.ByCategory(groupID, year, month)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"summary": summary})
}

// ByUser returns expenses by user.
// GET /api/v1/groups/:gid/expenses/by-user?year=&month=
func (h *ExpenseHandler) ByUser(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	year, _ := strconv.Atoi(c.Query("year"))
	month, _ := strconv.Atoi(c.Query("month"))

	summary, err := h.expenseService.ByUser(groupID, year, month)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"summary": summary})
}
