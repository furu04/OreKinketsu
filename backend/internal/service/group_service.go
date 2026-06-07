package service

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"time"

	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

// GroupService handles group-related business logic.
type GroupService struct {
	groupRepo *repository.GroupRepository
}

// NewGroupService creates a new GroupService.
func NewGroupService(groupRepo *repository.GroupRepository) *GroupService {
	return &GroupService{groupRepo: groupRepo}
}

// CreateGroup creates a new group and adds the creator as owner.
func (s *GroupService) CreateGroup(ownerID, name string) (*model.Group, error) {
	inviteCode, err := generateInviteCode()
	if err != nil {
		return nil, err
	}

	group := &model.Group{
		Name:       name,
		InviteCode: inviteCode,
		OwnerID:    ownerID,
	}

	if err := s.groupRepo.Create(group); err != nil {
		return nil, err
	}

	// Add owner as approved member
	now := time.Now()
	member := &model.GroupMember{
		GroupID:     group.ID,
		UserID:      ownerID,
		Role:        model.RoleOwner,
		Status:      model.StatusApproved,
		RequestedAt: now,
		JoinedAt:    &now,
	}

	if err := s.groupRepo.CreateMember(member); err != nil {
		return nil, err
	}

	return group, nil
}

// GetUserGroups returns groups the user belongs to.
func (s *GroupService) GetUserGroups(userID string) ([]model.Group, error) {
	return s.groupRepo.FindByUserID(userID)
}

// GetGroup returns a group by ID (checks membership).
func (s *GroupService) GetGroup(groupID, userID string) (*model.Group, error) {
	if err := s.checkMembership(groupID, userID); err != nil {
		return nil, err
	}

	return s.groupRepo.FindByID(groupID)
}

// RegenerateInviteCode generates a new invite code (owner only).
func (s *GroupService) RegenerateInviteCode(groupID, userID string) (*model.Group, error) {
	if err := s.checkOwnership(groupID, userID); err != nil {
		return nil, err
	}

	group, err := s.groupRepo.FindByID(groupID)
	if err != nil {
		return nil, errors.New("group not found")
	}

	code, err := generateInviteCode()
	if err != nil {
		return nil, err
	}

	group.InviteCode = code
	if err := s.groupRepo.Update(group); err != nil {
		return nil, err
	}

	return group, nil
}

// JoinRequest creates a join request for a group using an invite code.
func (s *GroupService) JoinRequest(inviteCode, userID string) (*model.GroupMember, error) {
	group, err := s.groupRepo.FindByInviteCode(inviteCode)
	if err != nil {
		return nil, errors.New("invalid invite code")
	}

	// Check if already a member
	existing, _ := s.groupRepo.FindMember(group.ID, userID)
	if existing != nil {
		return nil, errors.New("already a member or pending request exists")
	}

	member := &model.GroupMember{
		GroupID:     group.ID,
		UserID:      userID,
		Role:        model.RoleMember,
		Status:      model.StatusPending,
		RequestedAt: time.Now(),
	}

	if err := s.groupRepo.CreateMember(member); err != nil {
		return nil, err
	}

	return member, nil
}

// GetPendingRequests returns pending join requests (owner only).
func (s *GroupService) GetPendingRequests(groupID, ownerID string) ([]model.GroupMember, error) {
	if err := s.checkOwnership(groupID, ownerID); err != nil {
		return nil, err
	}

	return s.groupRepo.FindPendingRequests(groupID)
}

// ApproveRequest approves a join request (owner only).
func (s *GroupService) ApproveRequest(groupID, ownerID, targetUserID string) error {
	if err := s.checkOwnership(groupID, ownerID); err != nil {
		return err
	}

	member, err := s.groupRepo.FindMember(groupID, targetUserID)
	if err != nil {
		return errors.New("request not found")
	}

	if member.Status != model.StatusPending {
		return errors.New("request is not pending")
	}

	now := time.Now()
	member.Status = model.StatusApproved
	member.JoinedAt = &now

	return s.groupRepo.UpdateMember(member)
}

// RejectRequest rejects a join request (owner only).
func (s *GroupService) RejectRequest(groupID, ownerID, targetUserID string) error {
	if err := s.checkOwnership(groupID, ownerID); err != nil {
		return err
	}

	member, err := s.groupRepo.FindMember(groupID, targetUserID)
	if err != nil {
		return errors.New("request not found")
	}

	if member.Status != model.StatusPending {
		return errors.New("request is not pending")
	}

	member.Status = model.StatusRejected
	return s.groupRepo.UpdateMember(member)
}

// GetMembers returns approved members of a group.
func (s *GroupService) GetMembers(groupID, userID string) ([]model.GroupMember, error) {
	if err := s.checkMembership(groupID, userID); err != nil {
		return nil, err
	}

	return s.groupRepo.FindApprovedMembers(groupID)
}

// RemoveMember removes a member from the group (owner only).
func (s *GroupService) RemoveMember(groupID, ownerID, targetUserID string) error {
	if err := s.checkOwnership(groupID, ownerID); err != nil {
		return err
	}

	if ownerID == targetUserID {
		return errors.New("cannot remove yourself")
	}

	return s.groupRepo.DeleteMember(groupID, targetUserID)
}

// UpdateGroup updates group information (owner only).
func (s *GroupService) UpdateGroup(groupID, userID, name string) (*model.Group, error) {
	if err := s.checkOwnership(groupID, userID); err != nil {
		return nil, err
	}

	group, err := s.groupRepo.FindByID(groupID)
	if err != nil {
		return nil, err
	}

	group.Name = name
	if err := s.groupRepo.Update(group); err != nil {
		return nil, err
	}

	return group, nil
}

// DeleteGroup deletes a group (owner only).
func (s *GroupService) DeleteGroup(groupID, userID string) error {
	if err := s.checkOwnership(groupID, userID); err != nil {
		return err
	}

	return s.groupRepo.Delete(groupID)
}

// checkMembership verifies user is an approved member.
func (s *GroupService) checkMembership(groupID, userID string) error {
	member, err := s.groupRepo.FindMember(groupID, userID)
	if err != nil || member.Status != model.StatusApproved {
		return errors.New("not a member of this group")
	}
	return nil
}

// checkOwnership verifies user is the group owner.
func (s *GroupService) checkOwnership(groupID, userID string) error {
	member, err := s.groupRepo.FindMember(groupID, userID)
	if err != nil || member.Role != model.RoleOwner {
		return errors.New("only the group owner can perform this action")
	}
	return nil
}

// CheckMembership is a public wrapper for membership verification (used by other services).
func (s *GroupService) CheckMembership(groupID, userID string) error {
	return s.checkMembership(groupID, userID)
}

func generateInviteCode() (string, error) {
	b := make([]byte, 5) // 10 hex characters
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}
