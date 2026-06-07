package handler

import (
	"net/http"

	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// CategoryHandler handles category-related endpoints.
type CategoryHandler struct {
	categoryService *service.CategoryService
	groupService    *service.GroupService
}

// NewCategoryHandler creates a new CategoryHandler.
func NewCategoryHandler(categoryService *service.CategoryService, groupService *service.GroupService) *CategoryHandler {
	return &CategoryHandler{categoryService: categoryService, groupService: groupService}
}

type createCategoryRequest struct {
	Name          string `json:"name" binding:"required"`
	IsAISuggested bool   `json:"is_ai_suggested"`
}

type updateCategoryRequest struct {
	Name      string `json:"name"`
	Confirmed *bool  `json:"confirmed"`
}

// ListCategories returns categories for a group.
// GET /api/v1/groups/:gid/categories
func (h *CategoryHandler) ListCategories(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	categories, err := h.categoryService.GetCategories(groupID)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"categories": categories})
}

// CreateCategory creates a new category.
// POST /api/v1/groups/:gid/categories
func (h *CategoryHandler) CreateCategory(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req createCategoryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	category, err := h.categoryService.CreateCategory(groupID, req.Name, req.IsAISuggested)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "CREATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"category": category})
}

// UpdateCategory updates a category.
// PUT /api/v1/groups/:gid/categories/:id
func (h *CategoryHandler) UpdateCategory(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	categoryID := c.Param("cid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req updateCategoryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	category, err := h.categoryService.UpdateCategory(groupID, categoryID, req.Name, req.Confirmed)
	if err != nil {
		middleware.RespondError(c, http.StatusNotFound, "NOT_FOUND", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"category": category})
}

// DeleteCategory deletes a category.
// DELETE /api/v1/groups/:gid/categories/:id
func (h *CategoryHandler) DeleteCategory(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	categoryID := c.Param("cid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	if err := h.categoryService.DeleteCategory(groupID, categoryID); err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "DELETE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "category deleted"})
}
