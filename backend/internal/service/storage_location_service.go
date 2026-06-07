package service

import (
	"errors"

	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

// StorageLocationService handles storage location business logic.
type StorageLocationService struct {
	locationRepo *repository.StorageLocationRepository
}

// NewStorageLocationService creates a new StorageLocationService.
func NewStorageLocationService(locationRepo *repository.StorageLocationRepository) *StorageLocationService {
	return &StorageLocationService{locationRepo: locationRepo}
}

// CreateLocation creates a new storage location in a group.
func (s *StorageLocationService) CreateLocation(groupID, name, description string) (*model.StorageLocation, error) {
	if name == "" {
		return nil, errors.New("location name is required")
	}

	location := &model.StorageLocation{
		GroupID:     groupID,
		Name:        name,
		Description: description,
	}

	if err := s.locationRepo.Create(location); err != nil {
		return nil, err
	}

	return location, nil
}

// GetLocations returns all storage locations for a group.
func (s *StorageLocationService) GetLocations(groupID string) ([]model.StorageLocation, error) {
	return s.locationRepo.FindByGroupID(groupID)
}

// GetAllLocations returns all storage locations across all groups a user belongs to.
func (s *StorageLocationService) GetAllLocations(userID string, limit, offset int) ([]model.StorageLocation, error) {
	return s.locationRepo.FindByUserGroups(userID, limit, offset)
}

// UpdateLocation updates a storage location.
func (s *StorageLocationService) UpdateLocation(groupID, locationID, name, description string) (*model.StorageLocation, error) {
	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}

	if location.GroupID != groupID {
		return nil, errors.New("storage location does not belong to this group")
	}

	if name != "" {
		location.Name = name
	}
	location.Description = description

	if err := s.locationRepo.Update(location); err != nil {
		return nil, err
	}

	return location, nil
}

// DeleteLocation deletes a storage location and all its stocks.
func (s *StorageLocationService) DeleteLocation(groupID, locationID string) error {
	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return errors.New("storage location not found")
	}

	if location.GroupID != groupID {
		return errors.New("storage location does not belong to this group")
	}

	return s.locationRepo.DeleteWithStocks(locationID)
}

// GetLocation returns a single storage location by ID with group validation.
func (s *StorageLocationService) GetLocation(groupID, locationID string) (*model.StorageLocation, error) {
	location, err := s.locationRepo.FindByID(locationID)
	if err != nil {
		return nil, errors.New("storage location not found")
	}

	if location.GroupID != groupID {
		return nil, errors.New("storage location does not belong to this group")
	}

	return location, nil
}
