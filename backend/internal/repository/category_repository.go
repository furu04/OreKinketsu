package repository

import (
	"ore-kinketsu-backend/internal/model"

	"gorm.io/gorm"
)

// CategoryRepository handles database operations for categories.
type CategoryRepository struct {
	db *gorm.DB
}

// NewCategoryRepository creates a new CategoryRepository.
func NewCategoryRepository(db *gorm.DB) *CategoryRepository {
	return &CategoryRepository{db: db}
}

// Create inserts a new category.
func (r *CategoryRepository) Create(category *model.Category) error {
	return r.db.Create(category).Error
}

// FindByID finds a category by ID.
func (r *CategoryRepository) FindByID(id string) (*model.Category, error) {
	var cat model.Category
	if err := r.db.Where("id = ?", id).First(&cat).Error; err != nil {
		return nil, err
	}
	return &cat, nil
}

// FindByGroupID returns categories for a group (including system-wide ones where group_id is null).
func (r *CategoryRepository) FindByGroupID(groupID string) ([]model.Category, error) {
	var cats []model.Category
	err := r.db.Where("group_id = ? OR group_id IS NULL", groupID).Find(&cats).Error
	return cats, err
}

// FindByNameAndGroup finds a category by name within a group (including system-wide).
func (r *CategoryRepository) FindByNameAndGroup(name, groupID string) (*model.Category, error) {
	var cat model.Category
	err := r.db.Where("name = ? AND (group_id = ? OR group_id IS NULL)", name, groupID).First(&cat).Error
	if err != nil {
		return nil, err
	}
	return &cat, nil
}

// Update updates a category.
func (r *CategoryRepository) Update(category *model.Category) error {
	return r.db.Save(category).Error
}

// Delete removes a category.
func (r *CategoryRepository) Delete(id string) error {
	return r.db.Where("id = ?", id).Delete(&model.Category{}).Error
}
