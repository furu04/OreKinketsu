package repository

import (
	"ore-kinketsu-backend/internal/model"

	"gorm.io/gorm"
)

// ProductRepository handles database operations for products.
type ProductRepository struct {
	db *gorm.DB
}

// NewProductRepository creates a new ProductRepository.
func NewProductRepository(db *gorm.DB) *ProductRepository {
	return &ProductRepository{db: db}
}

// Create inserts a new product.
func (r *ProductRepository) Create(product *model.Product) error {
	return r.db.Create(product).Error
}

// FindByID finds a product by ID.
func (r *ProductRepository) FindByID(id string) (*model.Product, error) {
	var product model.Product
	if err := r.db.Preload("Category").Where("id = ?", id).First(&product).Error; err != nil {
		return nil, err
	}
	return &product, nil
}

// FindByJanCode finds a product by JAN code.
func (r *ProductRepository) FindByJanCode(janCode string) (*model.Product, error) {
	var product model.Product
	if err := r.db.Preload("Category").Where("jan_code = ?", janCode).First(&product).Error; err != nil {
		return nil, err
	}
	return &product, nil
}

// Search searches products by name, description, or tags.
func (r *ProductRepository) Search(query string) ([]model.Product, error) {
	var products []model.Product
	like := "%" + query + "%"
	err := r.db.
		Preload("Category").
		Where("name LIKE ? OR description LIKE ?", like, like).
		Limit(50).
		Find(&products).Error
	return products, err
}

// Update updates a product.
func (r *ProductRepository) Update(product *model.Product) error {
	return r.db.Save(product).Error
}

// UpdateCategoryID updates only the category_id field of a product.
func (r *ProductRepository) UpdateCategoryID(id string, categoryID string) error {
	return r.db.Model(&model.Product{}).Where("id = ?", id).Update("category_id", categoryID).Error
}
