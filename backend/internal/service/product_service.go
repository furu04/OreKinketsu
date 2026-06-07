package service

import (
	"context"
	"errors"
	"time"

	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

// ProductService handles product-related business logic.
type ProductService struct {
	productRepo *repository.ProductRepository
}

// NewProductService creates a new ProductService.
func NewProductService(
	productRepo *repository.ProductRepository,
) *ProductService {
	return &ProductService{
		productRepo: productRepo,
	}
}

// SearchByText searches products by name/description.
func (s *ProductService) SearchByText(query string) ([]model.Product, error) {
	return s.productRepo.Search(query)
}

// ManualRegister creates a product manually.
func (s *ProductService) ManualRegister(name, description, imageURL string, categoryID *string) (*model.Product, error) {
	if name == "" {
		return nil, errors.New("product name is required")
	}

	product := &model.Product{
		Name:        name,
		Description: description,
		ImageURL:    imageURL,
		CategoryID:  categoryID,
		Source:      model.SourceManual,
	}

	if err := s.productRepo.Create(product); err != nil {
		return nil, err
	}

	return product, nil
}

// ImageRegister creates a product from an image upload (AI analysis placeholder).
func (s *ProductService) ImageRegister(imageURL string) (*model.Product, error) {
	// TODO: Integrate AI image analysis for tag generation and category suggestion
	product := &model.Product{
		Name:     "画像から登録された商品",
		ImageURL: imageURL,
		Source:   model.SourceImage,
	}

	if err := s.productRepo.Create(product); err != nil {
		return nil, err
	}

	return product, nil
}

// UpdateProduct updates an existing product's name and description.
func (s *ProductService) UpdateProduct(ctx context.Context, productID, name, description, imageURL string) (*model.Product, error) {
	product, err := s.productRepo.FindByID(productID)
	if err != nil {
		return nil, err
	}
	if product == nil {
		return nil, errors.New("product not found")
	}

	// Update only provided fields
	if name != "" {
		product.Name = name
	}
	if description != "" {
		product.Description = description
	}
	if imageURL != "" {
		product.ImageURL = imageURL
	}

	product.UpdatedAt = time.Now()

	if err := s.productRepo.Update(product); err != nil {
		return nil, err
	}

	return product, nil
}
