package service

import (
	"encoding/json"
	"errors"

	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

// StockService handles stock-related business logic.
type StockService struct {
	stockRepo    *repository.StockRepository
	productRepo  *repository.ProductRepository
	locationRepo *repository.StorageLocationRepository
	aiTagging    *AITaggingService // optional, may be nil
}

// NewStockService creates a new StockService.
func NewStockService(
	stockRepo *repository.StockRepository,
	productRepo *repository.ProductRepository,
	locationRepo *repository.StorageLocationRepository,
	aiTagging *AITaggingService,
) *StockService {
	return &StockService{
		stockRepo:    stockRepo,
		productRepo:  productRepo,
		locationRepo: locationRepo,
		aiTagging:    aiTagging,
	}
}

// GetStock returns a single stock item, verifying it belongs to the group.
func (s *StockService) GetStock(groupID, stockID string) (*model.Stock, error) {
	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return nil, errors.New("stock not found")
	}

	location, err := s.locationRepo.FindByID(stock.StorageLocationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return nil, errors.New("stock does not belong to this group")
	}

	return stock, nil
}

// UpdateStock updates user-editable stock fields (user_tags and low_stock_threshold).
func (s *StockService) UpdateStock(groupID, stockID string, userTags []string, lowStockThreshold *int) (*model.Stock, error) {
	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return nil, errors.New("stock not found")
	}

	location, err := s.locationRepo.FindByID(stock.StorageLocationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return nil, errors.New("stock does not belong to this group")
	}

	if userTags != nil {
		tagsJSON, err := json.Marshal(userTags)
		if err != nil {
			return nil, errors.New("invalid user_tags format")
		}
		stock.UserTags = string(tagsJSON)
	}

	if lowStockThreshold != nil {
		stock.LowStockThreshold = *lowStockThreshold
	}

	if err := s.stockRepo.Update(stock); err != nil {
		return nil, err
	}
	return stock, nil
}

// GetStocksByGroup returns all stocks for a group (across all storage locations).
func (s *StockService) GetStocksByGroup(groupID string) ([]model.Stock, error) {
	return s.stockRepo.FindByGroupID(groupID)
}

// GetStocksByLocation returns all stocks for a specific storage location.
func (s *StockService) GetStocksByLocation(groupID, locationID string) ([]model.Stock, error) {
	// Verify location belongs to the group
	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return nil, errors.New("storage location does not belong to this group")
	}

	return s.stockRepo.FindByLocationID(locationID)
}

// AddStock creates a new stock entry for a product at a storage location.
func (s *StockService) AddStock(groupID, locationID, productID string) (*model.Stock, error) {
	// Verify location belongs to the group
	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return nil, errors.New("storage location does not belong to this group")
	}

	// Check if stock already exists for this location + product
	existing, _ := s.stockRepo.FindByLocationAndProduct(locationID, productID)
	if existing != nil {
		return existing, nil
	}

	stock := &model.Stock{
		GroupID:           groupID,
		StorageLocationID: locationID,
		ProductID:         productID,
		Quantity:          0,
	}

	if err := s.stockRepo.Create(stock); err != nil {
		return nil, err
	}

	// Load relations needed for AI tagging
	if s.aiTagging != nil {
		if full, err := s.stockRepo.FindByID(stock.ID); err == nil {
			go s.aiTagging.TagAndCategorize(full, groupID)
		}
	}

	return stock, nil
}

// Purchase adds stock quantity and records the purchase.
func (s *StockService) Purchase(groupID, locationID, stockID, userID string, quantity int, price *int, memo string) (*model.StockHistory, error) {
	if quantity <= 0 {
		return nil, errors.New("quantity must be positive")
	}

	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return nil, errors.New("stock not found")
	}

	// Verify stock belongs to the specified location and group
	if stock.StorageLocationID != locationID {
		return nil, errors.New("stock does not belong to this storage location")
	}

	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return nil, errors.New("storage location does not belong to this group")
	}

	// Update quantity
	stock.Quantity += quantity
	if err := s.stockRepo.Update(stock); err != nil {
		return nil, err
	}

	// Create history record
	history := &model.StockHistory{
		StockID:  stockID,
		UserID:   userID,
		Action:   model.ActionPurchase,
		Quantity: quantity,
		Price:    price,
		Memo:     memo,
	}

	if err := s.stockRepo.CreateHistory(history); err != nil {
		return nil, err
	}

	return history, nil
}

// Consume reduces stock quantity and records the consumption.
func (s *StockService) Consume(groupID, locationID, stockID, userID string, quantity int, memo string) (*model.StockHistory, error) {
	if quantity <= 0 {
		return nil, errors.New("quantity must be positive")
	}

	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return nil, errors.New("stock not found")
	}

	// Verify stock belongs to the specified location and group
	if stock.StorageLocationID != locationID {
		return nil, errors.New("stock does not belong to this storage location")
	}

	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return nil, errors.New("storage location does not belong to this group")
	}

	if stock.Quantity < quantity {
		return nil, errors.New("insufficient stock")
	}

	// Update quantity
	stock.Quantity -= quantity
	if err := s.stockRepo.Update(stock); err != nil {
		return nil, err
	}

	// Create history record
	history := &model.StockHistory{
		StockID:  stockID,
		UserID:   userID,
		Action:   model.ActionConsume,
		Quantity: quantity,
		Memo:     memo,
	}

	if err := s.stockRepo.CreateHistory(history); err != nil {
		return nil, err
	}

	return history, nil
}

// MoveStock moves a stock to a different storage location within the same group.
func (s *StockService) MoveStock(groupID, stockID, targetLocationID string) (*model.Stock, error) {
	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return nil, errors.New("stock not found")
	}

	// Verify current location belongs to the group
	currentLocation, err := s.locationRepo.FindByID(stock.StorageLocationID)
	if err != nil {
		return nil, errors.New("current storage location not found")
	}
	if currentLocation.GroupID != groupID {
		return nil, errors.New("stock does not belong to this group")
	}

	// Verify target location belongs to the same group
	targetLocation, err := s.locationRepo.FindByID(targetLocationID)
	if err != nil {
		return nil, errors.New("target storage location not found")
	}
	if targetLocation.GroupID != groupID {
		return nil, errors.New("target storage location does not belong to this group")
	}

	if stock.StorageLocationID == targetLocationID {
		return nil, errors.New("stock is already at the target location")
	}

	// Check if same product already exists at the target location
	existing, _ := s.stockRepo.FindByLocationAndProduct(targetLocationID, stock.ProductID)
	if existing != nil {
		// Merge quantities
		existing.Quantity += stock.Quantity
		if err := s.stockRepo.Update(existing); err != nil {
			return nil, err
		}
		// Remove old stock
		if err := s.stockRepo.Delete(stock.ID); err != nil {
			return nil, err
		}
		return existing, nil
	}

	// Move stock to new location
	stock.StorageLocationID = targetLocationID
	if err := s.stockRepo.Update(stock); err != nil {
		return nil, err
	}

	return stock, nil
}

// GetHistory returns the stock history for a specific stock.
func (s *StockService) GetHistory(groupID, stockID string) ([]model.StockHistory, error) {
	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return nil, errors.New("stock not found")
	}

	// Verify stock belongs to the group via its storage location
	location, err := s.locationRepo.FindByID(stock.StorageLocationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return nil, errors.New("stock does not belong to this group")
	}

	return s.stockRepo.FindHistoryByStockID(stockID)
}

// DeleteStock deletes a stock item and its history.
func (s *StockService) DeleteStock(groupID, locationID, stockID string) error {
	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return errors.New("stock not found")
	}

	// Verify stock belongs to the specified location
	if stock.StorageLocationID != locationID {
		return errors.New("stock does not belong to this location")
	}

	// Verify location belongs to the group
	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return errors.New("storage location does not belong to this group")
	}

	// Delete in transaction: first history, then stock
	return s.stockRepo.DeleteWithHistory(stockID)
}

// DeleteHistory deletes a single history record.
func (s *StockService) DeleteHistory(groupID, stockID, historyID string) error {
	stock, err := s.stockRepo.FindByID(stockID)
	if err != nil {
		return errors.New("stock not found")
	}

	location, err := s.locationRepo.FindByID(stock.StorageLocationID)
	if err != nil {
		return errors.New("storage location not found")
	}
	if location.GroupID != groupID {
		return errors.New("stock does not belong to this group")
	}

	return s.stockRepo.DeleteHistory(historyID)
}
