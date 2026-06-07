package model

import (
	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Category represents a product category.
// If GroupID is nil, it is a system-wide category.
type Category struct {
	ID            string  `gorm:"type:varchar(36);primaryKey" json:"id"`
	GroupID       *string `gorm:"type:varchar(36);index" json:"group_id"`
	Name          string  `gorm:"type:varchar(100);not null" json:"name"`
	IsAISuggested bool    `gorm:"not null;default:false" json:"is_ai_suggested"`
	Confirmed     bool    `gorm:"not null;default:false" json:"confirmed"`

	// Relations
	Group *Group `gorm:"foreignKey:GroupID" json:"group,omitempty"`
}

func (c *Category) BeforeCreate(tx *gorm.DB) error {
	if c.ID == "" {
		c.ID = uuid.New().String()
	}
	return nil
}
