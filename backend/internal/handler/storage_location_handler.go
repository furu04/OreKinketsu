package handler

import (
	"net/http"
	"strconv"

	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// StorageLocationHandler handles storage location endpoints.
type StorageLocationHandler struct {
	locationService *service.StorageLocationService
	groupService    *service.GroupService
}

// NewStorageLocationHandler creates a new StorageLocationHandler.
func NewStorageLocationHandler(
	locationService *service.StorageLocationService,
	groupService *service.GroupService,
) *StorageLocationHandler {
	return &StorageLocationHandler{
		locationService: locationService,
		groupService:    groupService,
	}
}

type createLocationRequest struct {
	Name        string `json:"name" binding:"required"`
	Description string `json:"description"`
}

type updateLocationRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

// CreateLocation creates a new storage location in a group.
// POST /api/v1/groups/:gid/locations
func (h *StorageLocationHandler) CreateLocation(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req createLocationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	location, err := h.locationService.CreateLocation(groupID, req.Name, req.Description)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "CREATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"location": location})
}

// ListLocations returns all storage locations for a group.
// GET /api/v1/groups/:gid/locations
func (h *StorageLocationHandler) ListLocations(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	locations, err := h.locationService.GetLocations(groupID)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"locations": locations})
}

// GetLocation returns a specific storage location.
// GET /api/v1/groups/:gid/locations/:lid
func (h *StorageLocationHandler) GetLocation(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	location, err := h.locationService.GetLocation(groupID, locationID)
	if err != nil {
		middleware.RespondError(c, http.StatusNotFound, "NOT_FOUND", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"location": location})
}

// UpdateLocation updates a storage location.
// PUT /api/v1/groups/:gid/locations/:lid
func (h *StorageLocationHandler) UpdateLocation(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req updateLocationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	location, err := h.locationService.UpdateLocation(groupID, locationID, req.Name, req.Description)
	if err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "UPDATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"location": location})
}

// DeleteLocation deletes a storage location.
// DELETE /api/v1/groups/:gid/locations/:lid
func (h *StorageLocationHandler) DeleteLocation(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	locationID := c.Param("lid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	if err := h.locationService.DeleteLocation(groupID, locationID); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "DELETE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "storage location deleted"})
}

// ListAllLocations returns all storage locations across all groups the user belongs to.
// GET /api/v1/locations
func (h *StorageLocationHandler) ListAllLocations(c *gin.Context) {
	userID := c.GetString("userID")

	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "0"))
	offset, _ := strconv.Atoi(c.DefaultQuery("offset", "0"))

	locations, err := h.locationService.GetAllLocations(userID, limit, offset)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"locations": locations})
}
