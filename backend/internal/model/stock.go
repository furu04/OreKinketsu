package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Stock represents inventory for a product at a specific storage location.
type Stock struct {
	ID                   string    `gorm:"type:varchar(36);primaryKey" json:"id"`
	GroupID              string    `gorm:"type:varchar(36);not null;index" json:"group_id"`
	StorageLocationID    string    `gorm:"type:varchar(36);not null;index" json:"storage_location_id"`
	ProductID            string    `gorm:"type:varchar(36);not null" json:"product_id"`
	UserUploadedImageURL string    `gorm:"type:text" json:"user_uploaded_image_url"`
	Quantity             int       `gorm:"not null;default:0" json:"quantity"`
	LowStockThreshold    int       `gorm:"not null;default:0" json:"low_stock_threshold"`
	AITags               string    `gorm:"type:text" json:"ai_tags"`   // JSON string
	UserTags             string    `gorm:"type:text" json:"user_tags"` // JSON string
	UpdatedAt            time.Time `json:"updated_at"`

	// Relations
	Group           Group           `gorm:"foreignKey:GroupID" json:"group,omitempty"`
	StorageLocation StorageLocation `gorm:"foreignKey:StorageLocationID" json:"storage_location,omitempty"`
	Product         Product         `gorm:"foreignKey:ProductID" json:"product,omitempty"`
}

func (s *Stock) BeforeCreate(tx *gorm.DB) error {
	if s.ID == "" {
		s.ID = uuid.New().String()
	}
	return nil
}

// StockAction represents the type of stock operation.
type StockAction string

const (
	ActionPurchase StockAction = "purchase"
	ActionConsume  StockAction = "consume"
)

// StockHistory records purchase and consume operations on stock.
type StockHistory struct {
	ID        string      `gorm:"type:varchar(36);primaryKey" json:"id"`
	StockID   string      `gorm:"type:varchar(36);not null;index" json:"stock_id"`
	UserID    string      `gorm:"type:varchar(36);not null" json:"user_id"`
	Action    StockAction `gorm:"type:varchar(20);not null" json:"action"`
	Quantity  int         `gorm:"not null" json:"quantity"`
	Price     *int        `json:"price"`
	Memo      string      `gorm:"type:text" json:"memo"`
	CreatedAt time.Time   `json:"created_at"`

	// Relations
	Stock Stock `gorm:"foreignKey:StockID" json:"stock,omitempty"`
	User  User  `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

func (h *StockHistory) BeforeCreate(tx *gorm.DB) error {
	if h.ID == "" {
		h.ID = uuid.New().String()
	}
	return nil
}
