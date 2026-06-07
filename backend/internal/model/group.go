package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Group represents a user group for shared inventory.
type Group struct {
	ID         string    `gorm:"type:varchar(36);primaryKey" json:"id"`
	Name       string    `gorm:"type:varchar(100);not null" json:"name"`
	InviteCode string    `gorm:"type:varchar(20);uniqueIndex;not null" json:"invite_code"`
	OwnerID    string    `gorm:"type:varchar(36);not null" json:"owner_id"`
	CreatedAt  time.Time `json:"created_at"`

	// Relations
	Owner   User          `gorm:"foreignKey:OwnerID" json:"owner,omitempty"`
	Members []GroupMember `gorm:"foreignKey:GroupID" json:"members,omitempty"`
}

func (g *Group) BeforeCreate(tx *gorm.DB) error {
	if g.ID == "" {
		g.ID = uuid.New().String()
	}
	return nil
}

// MemberRole represents roles within a group.
type MemberRole string

const (
	RoleOwner  MemberRole = "owner"
	RoleMember MemberRole = "member"
)

// MemberStatus represents the status of a group membership request.
type MemberStatus string

const (
	StatusPending  MemberStatus = "pending"
	StatusApproved MemberStatus = "approved"
	StatusRejected MemberStatus = "rejected"
)

// GroupMember represents the many-to-many relationship between users and groups.
type GroupMember struct {
	GroupID     string        `gorm:"type:varchar(36);primaryKey" json:"group_id"`
	UserID     string        `gorm:"type:varchar(36);primaryKey" json:"user_id"`
	Role       MemberRole    `gorm:"type:varchar(20);not null;default:member" json:"role"`
	Status     MemberStatus  `gorm:"type:varchar(20);not null;default:pending" json:"status"`
	RequestedAt time.Time    `json:"requested_at"`
	JoinedAt   *time.Time    `json:"joined_at"`

	// Relations
	User  User  `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Group Group `gorm:"foreignKey:GroupID" json:"group,omitempty"`
}
