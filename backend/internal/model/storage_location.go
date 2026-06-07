package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// StorageLocation represents a storage location within a group.
type StorageLocation struct {
	ID          string    `gorm:"type:varchar(36);primaryKey" json:"id"`
	GroupID     string    `gorm:"type:varchar(36);not null;index" json:"group_id"`
	Name        string    `gorm:"type:varchar(100);not null" json:"name"`
	Description string    `gorm:"type:text" json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	// Relations
	Group Group `gorm:"foreignKey:GroupID" json:"group,omitempty"`
}

func (sl *StorageLocation) BeforeCreate(tx *gorm.DB) error {
	if sl.ID == "" {
		sl.ID = uuid.New().String()
	}
	return nil
}
