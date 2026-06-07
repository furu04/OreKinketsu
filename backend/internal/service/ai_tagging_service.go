package service

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"strings"

	"ore-kinketsu-backend/internal/external"
	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

// AITaggingService generates AI tags and suggests categories for products.
type AITaggingService struct {
	gemini       *external.GeminiClient
	categoryRepo *repository.CategoryRepository
	stockRepo    *repository.StockRepository
	productRepo  *repository.ProductRepository
}

// NewAITaggingService creates a new AITaggingService.
func NewAITaggingService(
	gemini *external.GeminiClient,
	categoryRepo *repository.CategoryRepository,
	stockRepo *repository.StockRepository,
	productRepo *repository.ProductRepository,
) *AITaggingService {
	return &AITaggingService{
		gemini:       gemini,
		categoryRepo: categoryRepo,
		stockRepo:    stockRepo,
		productRepo:  productRepo,
	}
}

// TagAndCategorize runs AI tag generation and category suggestion in the background.
// It is safe to call from a goroutine.
func (s *AITaggingService) TagAndCategorize(stock *model.Stock, groupID string) {
	product := stock.Product

	// --- AI Tags ---
	tags, err := s.generateTags(product)
	if err != nil {
		log.Printf("[AI Tagging] failed to generate tags for stock %s: %v", stock.ID, err)
	} else if len(tags) > 0 {
		tagsJSON, _ := json.Marshal(tags)
		if err := s.stockRepo.UpdateAITags(stock.ID, string(tagsJSON)); err != nil {
			log.Printf("[AI Tagging] failed to save ai_tags for stock %s: %v", stock.ID, err)
		}
	}

	// --- AI Category suggestion (only if product has no category) ---
	if product.CategoryID == nil {
		categoryID, err := s.suggestCategory(groupID, product)
		if err != nil {
			log.Printf("[AI Tagging] failed to suggest category for product %s: %v", product.ID, err)
		} else if categoryID != "" {
			if err := s.productRepo.UpdateCategoryID(product.ID, categoryID); err != nil {
				log.Printf("[AI Tagging] failed to save category for product %s: %v", product.ID, err)
			}
		}
	}
}

// generateTags asks Gemini to generate tags for the product.
func (s *AITaggingService) generateTags(product model.Product) ([]string, error) {
	prompt := buildTagPrompt(product)
	raw, err := s.gemini.GenerateContent(context.Background(), prompt)
	if err != nil {
		return nil, err
	}
	return parseTagResponse(raw)
}

func buildTagPrompt(product model.Product) string {
	categoryName := ""
	if product.Category != nil {
		categoryName = product.Category.Name
	}
	return fmt.Sprintf(`以下の商品に適切なタグを5個以内で提案してください。タグは短い単語やフレーズにしてください。

商品名: %s
説明: %s
カテゴリ: %s

以下のJSON形式のみで回答してください（マークダウン不要）:
{"tags": ["タグ1", "タグ2"]}`, product.Name, product.Description, categoryName)
}

func parseTagResponse(raw string) ([]string, error) {
	cleaned := extractJSONObject(raw)
	var result struct {
		Tags []string `json:"tags"`
	}
	if err := json.Unmarshal([]byte(cleaned), &result); err != nil {
		return nil, fmt.Errorf("invalid tag response: %w", err)
	}
	return result.Tags, nil
}

// suggestCategory asks Gemini to suggest a category and creates/reuses it.
// Returns the category ID to assign to the product.
func (s *AITaggingService) suggestCategory(groupID string, product model.Product) (string, error) {
	categories, err := s.categoryRepo.FindByGroupID(groupID)
	if err != nil {
		return "", err
	}

	catNames := make([]string, len(categories))
	for i, c := range categories {
		catNames[i] = c.Name
	}

	prompt := buildCategoryPrompt(product, catNames)
	raw, err := s.gemini.GenerateContent(context.Background(), prompt)
	if err != nil {
		return "", err
	}

	suggestion, err := parseCategoryResponse(raw)
	if err != nil {
		return "", err
	}

	if suggestion.CategoryName == "" {
		return "", nil
	}

	// Check if it matches an existing category (case-insensitive)
	existing, err := s.categoryRepo.FindByNameAndGroup(suggestion.CategoryName, groupID)
	if err == nil && existing != nil {
		return existing.ID, nil
	}

	// Create new AI-suggested category
	newCat := &model.Category{
		GroupID:       &groupID,
		Name:          suggestion.CategoryName,
		IsAISuggested: true,
		Confirmed:     false,
	}
	if err := s.categoryRepo.Create(newCat); err != nil {
		return "", fmt.Errorf("failed to create suggested category: %w", err)
	}

	return newCat.ID, nil
}

func buildCategoryPrompt(product model.Product, existingCategories []string) string {
	catJSON, _ := json.Marshal(existingCategories)
	return fmt.Sprintf(`以下の商品に最も適切なカテゴリを提案してください。

商品名: %s
説明: %s

既存カテゴリ: %s

既存カテゴリから最も適切なものを選ぶか、適切なものがなければ新しいカテゴリ名を提案してください。

以下のJSON形式のみで回答してください（マークダウン不要）:
{"category_name": "カテゴリ名", "is_new": false}`, product.Name, product.Description, catJSON)
}

type categorySuggestion struct {
	CategoryName string `json:"category_name"`
	IsNew        bool   `json:"is_new"`
}

func parseCategoryResponse(raw string) (*categorySuggestion, error) {
	cleaned := extractJSONObject(raw)
	var result categorySuggestion
	if err := json.Unmarshal([]byte(cleaned), &result); err != nil {
		return nil, fmt.Errorf("invalid category response: %w", err)
	}
	return &result, nil
}

func extractJSONObject(raw string) string {
	s := raw
	if idx := strings.Index(s, "{"); idx >= 0 {
		s = s[idx:]
	}
	if idx := strings.LastIndex(s, "}"); idx >= 0 {
		s = s[:idx+1]
	}
	return s
}
