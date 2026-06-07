package handler

import (
	"net/http"

	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// StockHandler handles stock-related endpoints.
type StockHandler struct {
	stockService *service.StockService
	groupService *service.GroupService
}

// NewStockHandler creates a new StockHandler.
func NewStockHandler(stockService *service.StockService, groupService *service.GroupService) *StockHandler {
	return &StockHandler{stockService: stockService, groupService: groupService}
}

type addStockRequest struct {
	ProductID string `json:"product_id" binding:"required"`
}

type purchaseRequest struct {
	Quantity int    `json:"quantity" binding:"required,min=1"`
	Price    *int   `json:"price"`
	Memo     string `json:"memo"`
}

type consumeRequest struct {
	Quantity int    `json:"quantity" binding:"required,min=1"`
	Memo     string `json:"memo"`
}

type moveStockRequest struct {
	TargetLocationID string `json:"target_location_id" binding:"required"`
}

type updateStockRequest struct {
	UserTags          []string `json:"user_tags"`
	LowStockThreshold *int     `json:"low_stock_threshold"`
}

// UpdateStock updates user-editable fields of a stock.
// PUT /api/v1/groups/:gid/locations/:lid/stocks/:sid
func (h *StockHandler) UpdateStock(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")
	stockID := c.Param("sid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	// Verify stock belongs to the specified location
	stock, err := h.stockService.GetStock(groupID, stockID)
	if err != nil || stock.StorageLocationID != locationID {
		middleware.RespondError(c, http.StatusNotFound, "NOT_FOUND", "stock not found in this location")
		return
	}

	var req updateStockRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	updatedStock, err := h.stockService.UpdateStock(groupID, stockID, req.UserTags, req.LowStockThreshold)
	if err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "UPDATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"stock": updatedStock})
}

// GetStock returns a single stock item.
// GET /api/v1/groups/:gid/stocks/:sid
func (h *StockHandler) GetStock(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	stockID := c.Param("sid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	stock, err := h.stockService.GetStock(groupID, stockID)
	if err != nil {
		middleware.RespondError(c, http.StatusNotFound, "NOT_FOUND", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"stock": stock})
}

// ListGroupStocks returns all stocks for a group (across all storage locations).
// GET /api/v1/groups/:gid/stocks
func (h *StockHandler) ListGroupStocks(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	stocks, err := h.stockService.GetStocksByGroup(groupID)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"stocks": stocks})
}

// ListLocationStocks returns all stocks for a specific storage location.
// GET /api/v1/groups/:gid/locations/:lid/stocks
func (h *StockHandler) ListLocationStocks(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	stocks, err := h.stockService.GetStocksByLocation(groupID, locationID)
	if err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"stocks": stocks})
}

// AddStock adds a stock entry to a storage location.
// POST /api/v1/groups/:gid/locations/:lid/stocks
func (h *StockHandler) AddStock(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req addStockRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	stock, err := h.stockService.AddStock(groupID, locationID, req.ProductID)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "CREATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"stock": stock})
}

// Purchase records a purchase (adds stock).
// POST /api/v1/groups/:gid/locations/:lid/stocks/:sid/purchase
func (h *StockHandler) Purchase(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")
	stockID := c.Param("sid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req purchaseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	history, err := h.stockService.Purchase(groupID, locationID, stockID, userID, req.Quantity, req.Price, req.Memo)
	if err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "PURCHASE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"history": history})
}

// Consume records a consumption (reduces stock).
// POST /api/v1/groups/:gid/locations/:lid/stocks/:sid/consume
func (h *StockHandler) Consume(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")
	stockID := c.Param("sid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req consumeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	history, err := h.stockService.Consume(groupID, locationID, stockID, userID, req.Quantity, req.Memo)
	if err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "CONSUME_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"history": history})
}

// MoveStock moves a stock to a different storage location.
// POST /api/v1/groups/:gid/locations/:lid/stocks/:sid/move
func (h *StockHandler) MoveStock(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")
	stockID := c.Param("sid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	// Verify stock belongs to the specified location
	stock, err := h.stockService.GetStock(groupID, stockID)
	if err != nil || stock.StorageLocationID != locationID {
		middleware.RespondError(c, http.StatusNotFound, "NOT_FOUND", "stock not found in this location")
		return
	}

	var req moveStockRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	movedStock, err := h.stockService.MoveStock(groupID, stockID, req.TargetLocationID)
	if err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "MOVE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"stock": movedStock})
}

// GetHistory returns the stock history.
// GET /api/v1/groups/:gid/locations/:lid/stocks/:sid/history
func (h *StockHandler) GetHistory(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")
	stockID := c.Param("sid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	// Verify stock belongs to the specified location
	stock, err := h.stockService.GetStock(groupID, stockID)
	if err != nil || stock.StorageLocationID != locationID {
		middleware.RespondError(c, http.StatusNotFound, "NOT_FOUND", "stock not found in this location")
		return
	}

	history, err := h.stockService.GetHistory(groupID, stockID)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"history": history})
}

// DeleteStock deletes a stock item.
// DELETE /api/v1/groups/:gid/locations/:lid/stocks/:sid
func (h *StockHandler) DeleteStock(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")
	stockID := c.Param("sid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	if err := h.stockService.DeleteStock(groupID, locationID, stockID); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "DELETE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "stock deleted"})
}

// DeleteHistory deletes a single history record.
// DELETE /api/v1/groups/:gid/locations/:lid/stocks/:sid/history/:hid
func (h *StockHandler) DeleteHistory(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	stockID := c.Param("sid")
	historyID := c.Param("hid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	if err := h.stockService.DeleteHistory(groupID, stockID, historyID); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "DELETE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "history deleted"})
}
