package repository

import (
	"ore-kinketsu-backend/internal/model"

	"gorm.io/gorm"
)

// GroupRepository handles database operations for groups and group members.
type GroupRepository struct {
	db *gorm.DB
}

// NewGroupRepository creates a new GroupRepository.
func NewGroupRepository(db *gorm.DB) *GroupRepository {
	return &GroupRepository{db: db}
}

// Create inserts a new group.
func (r *GroupRepository) Create(group *model.Group) error {
	return r.db.Create(group).Error
}

// FindByID finds a group by ID.
func (r *GroupRepository) FindByID(id string) (*model.Group, error) {
	var group model.Group
	if err := r.db.Where("id = ?", id).First(&group).Error; err != nil {
		return nil, err
	}
	return &group, nil
}

// FindByUserID finds all groups that a user belongs to (approved only).
func (r *GroupRepository) FindByUserID(userID string) ([]model.Group, error) {
	var groups []model.Group
	err := r.db.
		Joins("JOIN group_members ON group_members.group_id = groups.id").
		Where("group_members.user_id = ? AND group_members.status = ?", userID, model.StatusApproved).
		Find(&groups).Error
	return groups, err
}

// FindByInviteCode finds a group by its invite code.
func (r *GroupRepository) FindByInviteCode(code string) (*model.Group, error) {
	var group model.Group
	if err := r.db.Where("invite_code = ?", code).First(&group).Error; err != nil {
		return nil, err
	}
	return &group, nil
}

// Update updates a group.
func (r *GroupRepository) Update(group *model.Group) error {
	return r.db.Save(group).Error
}

// Delete deletes a group and all associated data.
func (r *GroupRepository) Delete(groupID string) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		// 1. Delete StockHistory (references Stock)
		if err := tx.
			Where("stock_id IN (SELECT id FROM stocks WHERE group_id = ?)", groupID).
			Delete(&model.StockHistory{}).Error; err != nil {
			return err
		}

		// 2. Delete Stock (references Group and StorageLocation)
		if err := tx.Where("group_id = ?", groupID).Delete(&model.Stock{}).Error; err != nil {
			return err
		}

		// 3. Delete StorageLocation (references Group)
		if err := tx.Where("group_id = ?", groupID).Delete(&model.StorageLocation{}).Error; err != nil {
			return err
		}

		// 4. Delete Categories (references Group)
		if err := tx.Where("group_id = ?", groupID).Delete(&model.Category{}).Error; err != nil {
			return err
		}

		// 5. Delete GroupMembers (references Group)
		if err := tx.Where("group_id = ?", groupID).Delete(&model.GroupMember{}).Error; err != nil {
			return err
		}

		// 6. Delete the group itself
		if err := tx.Where("id = ?", groupID).Delete(&model.Group{}).Error; err != nil {
			return err
		}

		return nil
	})
}

// --- GroupMember operations ---

// CreateMember adds a new group member.
func (r *GroupRepository) CreateMember(member *model.GroupMember) error {
	return r.db.Create(member).Error
}

// FindMember finds a specific group member.
func (r *GroupRepository) FindMember(groupID, userID string) (*model.GroupMember, error) {
	var member model.GroupMember
	if err := r.db.Where("group_id = ? AND user_id = ?", groupID, userID).First(&member).Error; err != nil {
		return nil, err
	}
	return &member, nil
}

// FindApprovedMembers returns approved members of a group.
func (r *GroupRepository) FindApprovedMembers(groupID string) ([]model.GroupMember, error) {
	var members []model.GroupMember
	err := r.db.
		Preload("User").
		Where("group_id = ? AND status = ?", groupID, model.StatusApproved).
		Find(&members).Error
	return members, err
}

// FindPendingRequests returns pending join requests for a group.
func (r *GroupRepository) FindPendingRequests(groupID string) ([]model.GroupMember, error) {
	var members []model.GroupMember
	err := r.db.
		Preload("User").
		Where("group_id = ? AND status = ?", groupID, model.StatusPending).
		Find(&members).Error
	return members, err
}

// UpdateMember updates a group member record.
func (r *GroupRepository) UpdateMember(member *model.GroupMember) error {
	return r.db.Save(member).Error
}

// DeleteMember removes a member from a group.
func (r *GroupRepository) DeleteMember(groupID, userID string) error {
	return r.db.Where("group_id = ? AND user_id = ?", groupID, userID).Delete(&model.GroupMember{}).Error
}
