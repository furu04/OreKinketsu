package handler

import (
	"errors"
	"net/http"

	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// AISearchHandler handles AI-powered natural language search.
type AISearchHandler struct {
	aiSearchService *service.AISearchService
	groupService    *service.GroupService
	rateLimiter     *service.AIRateLimiter
}

// NewAISearchHandler creates a new AISearchHandler.
func NewAISearchHandler(aiSearchService *service.AISearchService, groupService *service.GroupService, rateLimiter *service.AIRateLimiter) *AISearchHandler {
	return &AISearchHandler{aiSearchService: aiSearchService, groupService: groupService, rateLimiter: rateLimiter}
}

type aiSearchRequest struct {
	Query string `json:"query" binding:"required"`
}

// Search performs an AI-powered natural language search.
// POST /api/v1/groups/:gid/ai-search
func (h *AISearchHandler) Search(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	// Rate limit check
	if err := h.rateLimiter.Check(userID); err != nil {
		middleware.RespondError(c, http.StatusTooManyRequests, "RATE_LIMIT", err.Error())
		return
	}

	var req aiSearchRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	result, err := h.aiSearchService.Search(c.Request.Context(), groupID, req.Query)
	if err != nil {
		if errors.Is(err, service.ErrInputTooLarge) {
			middleware.RespondError(c, http.StatusBadRequest, "INPUT_TOO_LARGE", err.Error())
			return
		}
		middleware.RespondError(c, http.StatusInternalServerError, "AI_SEARCH_ERROR", err.Error())
		return
	}

	// Count only successful searches
	h.rateLimiter.Increment(userID)

	c.JSON(http.StatusOK, gin.H{
		"stocks":    result.Stocks,
		"message":   result.Message,
		"remaining": h.rateLimiter.Remaining(userID),
	})
}
