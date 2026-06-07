package repository

import (
	"ore-kinketsu-backend/internal/model"

	"gorm.io/gorm"
)

// StorageLocationRepository handles database operations for storage locations.
type StorageLocationRepository struct {
	db *gorm.DB
}

// NewStorageLocationRepository creates a new StorageLocationRepository.
func NewStorageLocationRepository(db *gorm.DB) *StorageLocationRepository {
	return &StorageLocationRepository{db: db}
}

// Create inserts a new storage location.
func (r *StorageLocationRepository) Create(location *model.StorageLocation) error {
	return r.db.Create(location).Error
}

// FindByID finds a storage location by ID.
func (r *StorageLocationRepository) FindByID(id string) (*model.StorageLocation, error) {
	var location model.StorageLocation
	if err := r.db.Where("id = ?", id).First(&location).Error; err != nil {
		return nil, err
	}
	return &location, nil
}

// FindByGroupID returns all storage locations for a group.
func (r *StorageLocationRepository) FindByGroupID(groupID string) ([]model.StorageLocation, error) {
	var locations []model.StorageLocation
	err := r.db.Where("group_id = ?", groupID).Order("created_at ASC").Find(&locations).Error
	return locations, err
}

// FindByUserGroups returns all storage locations across all groups a user belongs to.
func (r *StorageLocationRepository) FindByUserGroups(userID string, limit, offset int) ([]model.StorageLocation, error) {
	var locations []model.StorageLocation
	query := r.db.
		Preload("Group").
		Joins("JOIN group_members ON group_members.group_id = storage_locations.group_id").
		Where("group_members.user_id = ? AND group_members.status = ?", userID, model.StatusApproved).
		Order("storage_locations.created_at ASC")

	if limit > 0 {
		query = query.Limit(limit)
	}
	if offset > 0 {
		query = query.Offset(offset)
	}

	err := query.Find(&locations).Error
	return locations, err
}

// Update updates a storage location.
func (r *StorageLocationRepository) Update(location *model.StorageLocation) error {
	return r.db.Save(location).Error
}

// Delete deletes a storage location by ID.
func (r *StorageLocationRepository) Delete(id string) error {
	return r.db.Where("id = ?", id).Delete(&model.StorageLocation{}).Error
}

// DeleteWithStocks deletes a storage location and all its stocks in a transaction.
func (r *StorageLocationRepository) DeleteWithStocks(id string) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		// 1. Delete StockHistory (references Stock)
		if err := tx.
			Where("stock_id IN (SELECT id FROM stocks WHERE storage_location_id = ?)", id).
			Delete(&model.StockHistory{}).Error; err != nil {
			return err
		}

		// 2. Delete Stock (references StorageLocation)
		if err := tx.Where("storage_location_id = ?", id).Delete(&model.Stock{}).Error; err != nil {
			return err
		}

		// 3. Delete StorageLocation
		if err := tx.Where("id = ?", id).Delete(&model.StorageLocation{}).Error; err != nil {
			return err
		}

		return nil
	})
}
