package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// ProductSource indicates how a product was registered.
type ProductSource string

const (
	SourceJanAPI ProductSource = "jan_api"
	SourceManual ProductSource = "manual"
	SourceImage  ProductSource = "image"
)

// Product represents a product master record (shared across groups).
type Product struct {
	ID          string        `gorm:"type:varchar(36);primaryKey" json:"id"`
	JanCode     *string       `gorm:"type:varchar(20);index" json:"jan_code"`
	Name        string        `gorm:"type:varchar(255);not null" json:"name"`
	ImageURL    string        `gorm:"type:text" json:"image_url"`
	Description string        `gorm:"type:text" json:"description"`
	CategoryID  *string       `gorm:"type:varchar(36)" json:"category_id"`
	Source      ProductSource `gorm:"type:varchar(20);not null" json:"source"`
	CreatedAt   time.Time     `json:"created_at"`
	UpdatedAt   time.Time     `json:"updated_at"`

	// Relations
	Category *Category `gorm:"foreignKey:CategoryID" json:"category,omitempty"`
}

func (p *Product) BeforeCreate(tx *gorm.DB) error {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	return nil
}
