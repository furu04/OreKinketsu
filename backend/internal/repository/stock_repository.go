package repository

import (
	"strings"

	"ore-kinketsu-backend/internal/model"

	"gorm.io/gorm"
)

// StockSearchFilters holds parameters for filtered stock search.
type StockSearchFilters struct {
	GroupID     string
	Keywords    []string
	CategoryIDs []string
	LocationIDs []string
	QuantityMax *int
	Limit       int
}

// SearchByFilters searches stocks with dynamic filters and returns up to Limit results.
func (r *StockRepository) SearchByFilters(f StockSearchFilters) ([]model.Stock, error) {
	var stocks []model.Stock
	q := r.db.
		Select("stocks.*").
		Preload("Product").
		Preload("Product.Category").
		Preload("StorageLocation").
		Joins("JOIN storage_locations ON storage_locations.id = stocks.storage_location_id").
		Joins("JOIN products ON products.id = stocks.product_id").
		Where("storage_locations.group_id = ?", f.GroupID)

	if len(f.Keywords) > 0 {
		conds := make([]string, 0, len(f.Keywords))
		args := make([]interface{}, 0, len(f.Keywords)*4)
		for _, kw := range f.Keywords {
			like := "%" + kw + "%"
			conds = append(conds, "(products.name LIKE ? OR products.description LIKE ? OR stocks.ai_tags LIKE ? OR stocks.user_tags LIKE ?)")
			args = append(args, like, like, like, like)
		}
		q = q.Where(strings.Join(conds, " OR "), args...)
	}

	if len(f.CategoryIDs) > 0 {
		q = q.Where("products.category_id IN ?", f.CategoryIDs)
	}

	if len(f.LocationIDs) > 0 {
		q = q.Where("stocks.storage_location_id IN ?", f.LocationIDs)
	}

	if f.QuantityMax != nil {
		q = q.Where("stocks.quantity <= ?", *f.QuantityMax)
	}

	limit := f.Limit
	if limit <= 0 {
		limit = 30
	}

	err := q.Limit(limit).Find(&stocks).Error
	return stocks, err
}

// StockRepository handles database operations for stocks and stock history.
type StockRepository struct {
	db *gorm.DB
}

// NewStockRepository creates a new StockRepository.
func NewStockRepository(db *gorm.DB) *StockRepository {
	return &StockRepository{db: db}
}

// Create inserts a new stock record.
func (r *StockRepository) Create(stock *model.Stock) error {
	return r.db.Create(stock).Error
}

// FindByID finds a stock by ID.
func (r *StockRepository) FindByID(id string) (*model.Stock, error) {
	var stock model.Stock
	if err := r.db.
		Preload("Product").
		Preload("Product.Category").
		Preload("StorageLocation").
		Where("id = ?", id).First(&stock).Error; err != nil {
		return nil, err
	}
	return &stock, nil
}

// FindByGroupID gets all stocks for a group (across all storage locations).
func (r *StockRepository) FindByGroupID(groupID string) ([]model.Stock, error) {
	var stocks []model.Stock
	err := r.db.
		Preload("Product").
		Preload("Product.Category").
		Preload("StorageLocation").
		Joins("JOIN storage_locations ON storage_locations.id = stocks.storage_location_id").
		Where("storage_locations.group_id = ?", groupID).
		Find(&stocks).Error
	return stocks, err
}

// FindByLocationID gets all stocks for a specific storage location.
func (r *StockRepository) FindByLocationID(locationID string) ([]model.Stock, error) {
	var stocks []model.Stock
	err := r.db.
		Preload("Product").
		Preload("Product.Category").
		Where("storage_location_id = ?", locationID).
		Find(&stocks).Error
	return stocks, err
}

// FindByLocationAndProduct checks if a stock already exists for a location + product.
func (r *StockRepository) FindByLocationAndProduct(locationID, productID string) (*model.Stock, error) {
	var stock model.Stock
	if err := r.db.Where("storage_location_id = ? AND product_id = ?", locationID, productID).First(&stock).Error; err != nil {
		return nil, err
	}
	return &stock, nil
}

// Update updates a stock record.
func (r *StockRepository) Update(stock *model.Stock) error {
	return r.db.Save(stock).Error
}

// UpdateAITags updates only the ai_tags field of a stock.
func (r *StockRepository) UpdateAITags(id string, aiTags string) error {
	return r.db.Model(&model.Stock{}).Where("id = ?", id).Update("ai_tags", aiTags).Error
}

// Delete deletes a stock record.
func (r *StockRepository) Delete(id string) error {
	return r.db.Where("id = ?", id).Delete(&model.Stock{}).Error
}

// --- StockHistory operations ---

// CreateHistory inserts a new stock history record.
func (r *StockRepository) CreateHistory(history *model.StockHistory) error {
	return r.db.Create(history).Error
}

// FindHistoryByStockID returns history records for a stock.
func (r *StockRepository) FindHistoryByStockID(stockID string) ([]model.StockHistory, error) {
	var history []model.StockHistory
	err := r.db.
		Preload("User").
		Where("stock_id = ?", stockID).
		Order("created_at DESC").
		Find(&history).Error
	return history, err
}

// DeleteWithHistory deletes a stock and its history in a transaction.
func (r *StockRepository) DeleteWithHistory(stockID string) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		// Delete all history records first
		if err := tx.Where("stock_id = ?", stockID).Delete(&model.StockHistory{}).Error; err != nil {
			return err
		}
		// Delete the stock
		return tx.Where("id = ?", stockID).Delete(&model.Stock{}).Error
	})
}

// DeleteHistory deletes a single history record.
func (r *StockRepository) DeleteHistory(historyID string) error {
	return r.db.Where("id = ?", historyID).Delete(&model.StockHistory{}).Error
}
