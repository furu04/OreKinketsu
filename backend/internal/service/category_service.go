package service

import (
	"errors"

	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

// CategoryService handles category-related business logic.
type CategoryService struct {
	categoryRepo *repository.CategoryRepository
}

// NewCategoryService creates a new CategoryService.
func NewCategoryService(categoryRepo *repository.CategoryRepository) *CategoryService {
	return &CategoryService{categoryRepo: categoryRepo}
}

// GetCategories returns categories for a group (including system-wide ones).
func (s *CategoryService) GetCategories(groupID string) ([]model.Category, error) {
	return s.categoryRepo.FindByGroupID(groupID)
}

// CreateCategory creates a new category for a group.
func (s *CategoryService) CreateCategory(groupID, name string, isAISuggested bool) (*model.Category, error) {
	if name == "" {
		return nil, errors.New("category name is required")
	}

	category := &model.Category{
		GroupID:       &groupID,
		Name:          name,
		IsAISuggested: isAISuggested,
		Confirmed:    !isAISuggested,
	}

	if err := s.categoryRepo.Create(category); err != nil {
		return nil, err
	}

	return category, nil
}

// UpdateCategory updates a category.
func (s *CategoryService) UpdateCategory(groupID, id, name string, confirmed *bool) (*model.Category, error) {
	cat, err := s.categoryRepo.FindByID(id)
	if err != nil {
		return nil, errors.New("category not found")
	}

	// Verify category belongs to the specified group
	if cat.GroupID == nil || *cat.GroupID != groupID {
		return nil, errors.New("category does not belong to this group")
	}

	if name != "" {
		cat.Name = name
	}
	if confirmed != nil {
		cat.Confirmed = *confirmed
	}

	if err := s.categoryRepo.Update(cat); err != nil {
		return nil, err
	}

	return cat, nil
}

// DeleteCategory deletes a category.
func (s *CategoryService) DeleteCategory(groupID, id string) error {
	cat, err := s.categoryRepo.FindByID(id)
	if err != nil {
		return errors.New("category not found")
	}

	// Verify category belongs to the specified group
	if cat.GroupID == nil || *cat.GroupID != groupID {
		return errors.New("category does not belong to this group")
	}

	return s.categoryRepo.Delete(id)
}
