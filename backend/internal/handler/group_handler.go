package handler

import (
	"net/http"

	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// GroupHandler handles group-related endpoints.
type GroupHandler struct {
	groupService *service.GroupService
}

// NewGroupHandler creates a new GroupHandler.
func NewGroupHandler(groupService *service.GroupService) *GroupHandler {
	return &GroupHandler{groupService: groupService}
}

type createGroupRequest struct {
	Name string `json:"name" binding:"required"`
}

type joinGroupRequest struct {
	InviteCode string `json:"invite_code" binding:"required"`
}

// CreateGroup creates a new group.
// POST /api/v1/groups
func (h *GroupHandler) CreateGroup(c *gin.Context) {
	userID := c.GetString("userID")

	var req createGroupRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	group, err := h.groupService.CreateGroup(userID, req.Name)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "CREATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"group": group})
}

// ListGroups returns groups the user belongs to.
// GET /api/v1/groups
func (h *GroupHandler) ListGroups(c *gin.Context) {
	userID := c.GetString("userID")

	groups, err := h.groupService.GetUserGroups(userID)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "FETCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"groups": groups})
}

// GetGroup returns a group detail.
// GET /api/v1/groups/:id
func (h *GroupHandler) GetGroup(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	group, err := h.groupService.GetGroup(groupID, userID)
	if err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"group": group})
}

// RegenerateInvite generates a new invite code.
// POST /api/v1/groups/:id/invite
func (h *GroupHandler) RegenerateInvite(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	group, err := h.groupService.RegenerateInviteCode(groupID, userID)
	if err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"group": group})
}

// JoinGroup creates a join request.
// POST /api/v1/groups/join
func (h *GroupHandler) JoinGroup(c *gin.Context) {
	userID := c.GetString("userID")

	var req joinGroupRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	member, err := h.groupService.JoinRequest(req.InviteCode, userID)
	if err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "JOIN_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"member": member})
}

// ListRequests returns pending join requests.
// GET /api/v1/groups/:id/requests
func (h *GroupHandler) ListRequests(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	requests, err := h.groupService.GetPendingRequests(groupID, userID)
	if err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"requests": requests})
}

// ApproveRequest approves a join request.
// PUT /api/v1/groups/:id/requests/:uid/approve
func (h *GroupHandler) ApproveRequest(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	targetUID := c.Param("uid")

	if err := h.groupService.ApproveRequest(groupID, userID, targetUID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "approved"})
}

// RejectRequest rejects a join request.
// PUT /api/v1/groups/:id/requests/:uid/reject
func (h *GroupHandler) RejectRequest(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	targetUID := c.Param("uid")

	if err := h.groupService.RejectRequest(groupID, userID, targetUID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "rejected"})
}

// ListMembers returns approved members.
// GET /api/v1/groups/:id/members
func (h *GroupHandler) ListMembers(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	members, err := h.groupService.GetMembers(groupID, userID)
	if err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"members": members})
}

// RemoveMember removes a member from the group.
// DELETE /api/v1/groups/:id/members/:uid
func (h *GroupHandler) RemoveMember(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	targetUID := c.Param("uid")

	if err := h.groupService.RemoveMember(groupID, userID, targetUID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "member removed"})
}

type updateGroupRequest struct {
	Name string `json:"name" binding:"required"`
}

// UpdateGroup updates group information.
// PUT /api/v1/groups/:gid
func (h *GroupHandler) UpdateGroup(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	var req updateGroupRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	group, err := h.groupService.UpdateGroup(groupID, userID, req.Name)
	if err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"group": group})
}

// DeleteGroup deletes a group.
// DELETE /api/v1/groups/:gid
func (h *GroupHandler) DeleteGroup(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.DeleteGroup(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "group deleted"})
}
