package service

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"unicode/utf8"

	"ore-kinketsu-backend/internal/external"
	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

const maxInputTokens = 10000

// charsPerToken is a conservative estimate for mixed Japanese/English text.
const charsPerToken = 2

// AISearchService handles AI-powered natural language stock search.
type AISearchService struct {
	stockRepo    *repository.StockRepository
	locationRepo *repository.StorageLocationRepository
	categoryRepo *repository.CategoryRepository
	gemini       *external.GeminiClient
}

// NewAISearchService creates a new AISearchService.
func NewAISearchService(
	stockRepo *repository.StockRepository,
	locationRepo *repository.StorageLocationRepository,
	categoryRepo *repository.CategoryRepository,
	gemini *external.GeminiClient,
) *AISearchService {
	return &AISearchService{
		stockRepo:    stockRepo,
		locationRepo: locationRepo,
		categoryRepo: categoryRepo,
		gemini:       gemini,
	}
}

// AISearchResult is the result of an AI search.
type AISearchResult struct {
	Stocks  []model.Stock `json:"stocks"`
	Message string        `json:"message"`
}

// stage1Response is the filter extraction result from Gemini (Stage 1).
type stage1Response struct {
	Keywords      []string `json:"keywords"`
	CategoryNames []string `json:"category_names"`
	LocationNames []string `json:"location_names"`
	QuantityMax   *int     `json:"quantity_max"`
}

// stage2Response is the final ranking result from Gemini (Stage 3).
type stage2Response struct {
	StockIDs []string `json:"stock_ids"`
	Message  string   `json:"message"`
}

// stockSummary is a compact representation of a stock for the AI prompt.
type stockSummary struct {
	ID           string `json:"id"`
	ProductName  string `json:"product_name"`
	Description  string `json:"description,omitempty"`
	Category     string `json:"category,omitempty"`
	LocationName string `json:"location_name"`
	Quantity     int    `json:"quantity"`
	AITags       string `json:"ai_tags,omitempty"`
	UserTags     string `json:"user_tags,omitempty"`
}

// Search performs a 2-stage AI-powered natural language search.
//
// Stage 1: Send only category/location names to Gemini → extract search filters (low token cost).
// Stage 2: Run SQL with extracted filters → get up to 30 candidates.
// Stage 3: Send candidates to Gemini → get final ranked result and message.
func (s *AISearchService) Search(ctx context.Context, groupID, query string) (*AISearchResult, error) {
	if s.gemini == nil {
		return nil, errors.New("AI search is not configured")
	}

	// Fetch categories and locations (small data sets)
	categories, err := s.categoryRepo.FindByGroupID(groupID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch categories: %w", err)
	}
	locations, err := s.locationRepo.FindByGroupID(groupID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch locations: %w", err)
	}

	// --- Stage 1: Extract search filters from natural language ---
	filters, err := s.extractFilters(ctx, query, categories, locations)
	if err != nil {
		return nil, fmt.Errorf("filter extraction failed: %w", err)
	}

	// Resolve category/location names to IDs
	categoryIDs := resolveCategories(filters.CategoryNames, categories)
	locationIDs := resolveLocations(filters.LocationNames, locations)

	// --- Stage 2: DB search with extracted filters (max 30) ---
	candidates, err := s.stockRepo.SearchByFilters(repository.StockSearchFilters{
		GroupID:     groupID,
		Keywords:    filters.Keywords,
		CategoryIDs: categoryIDs,
		LocationIDs: locationIDs,
		QuantityMax: filters.QuantityMax,
		Limit:       30,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to search stocks: %w", err)
	}

	if len(candidates) == 0 {
		return &AISearchResult{
			Stocks:  []model.Stock{},
			Message: "条件に一致する在庫が見つかりませんでした。",
		}, nil
	}

	// --- Stage 3: Rerank and answer with actual data ---
	summaries := buildSummaries(candidates)
	summaryJSON, err := json.Marshal(summaries)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal summaries: %w", err)
	}

	finalPrompt := buildFinalPrompt(query, string(summaryJSON))
	rawResponse, err := s.generateWithTokenCheck(ctx, finalPrompt)
	if err != nil {
		return nil, fmt.Errorf("AI reranking failed: %w", err)
	}

	finalResp, err := parseFinalResponse(rawResponse)
	if err != nil {
		return nil, fmt.Errorf("failed to parse AI response: %w", err)
	}

	// Filter candidates by returned IDs
	idSet := make(map[string]bool, len(finalResp.StockIDs))
	for _, id := range finalResp.StockIDs {
		idSet[id] = true
	}
	matched := make([]model.Stock, 0)
	for _, st := range candidates {
		if idSet[st.ID] {
			matched = append(matched, st)
		}
	}

	return &AISearchResult{
		Stocks:  matched,
		Message: finalResp.Message,
	}, nil
}

// extractFilters calls Gemini to parse the query into structured search filters.
func (s *AISearchService) extractFilters(ctx context.Context, query string, categories []model.Category, locations []model.StorageLocation) (*stage1Response, error) {
	catNames := make([]string, len(categories))
	for i, c := range categories {
		catNames[i] = c.Name
	}
	locNames := make([]string, len(locations))
	for i, l := range locations {
		locNames[i] = l.Name
	}

	prompt := buildFilterPrompt(query, catNames, locNames)
	raw, err := s.generateWithTokenCheck(ctx, prompt)
	if err != nil {
		return nil, err
	}
	return parseFilterResponse(raw)
}

func buildFilterPrompt(query string, categoryNames, locationNames []string) string {
	catJSON, _ := json.Marshal(categoryNames)
	locJSON, _ := json.Marshal(locationNames)
	return fmt.Sprintf(`あなたは在庫管理アシスタントです。ユーザーの質問から検索フィルターを抽出してください。

利用可能なカテゴリ: %s
利用可能な保管場所: %s

ユーザーの質問: %s

以下のJSON形式のみで回答してください（マークダウン不要）:
{
  "keywords": ["検索キーワード1", "検索キーワード2"],
  "category_names": ["カテゴリ名"],
  "location_names": ["保管場所名"],
  "quantity_max": null
}

- keywordsは商品名・説明から検索するキーワード（関連しそうな単語を複数）
- category_namesは上記リストの中から該当するもの（なければ空配列）
- location_namesは上記リストの中から該当するもの（なければ空配列）
- quantity_maxは「少ない」「残り少ない」など数量条件がある場合のみ数値、なければnull`, catJSON, locJSON, query)
}

func parseFilterResponse(raw string) (*stage1Response, error) {
	cleaned := extractJSON(raw)
	var result stage1Response
	if err := json.Unmarshal([]byte(cleaned), &result); err != nil {
		// フォールバック: キーワードのみでフィルタリング
		return &stage1Response{Keywords: []string{}}, nil
	}
	return &result, nil
}

func buildFinalPrompt(query, summaryJSON string) string {
	return fmt.Sprintf(`あなたは在庫管理アシスタントです。以下の在庫データから、ユーザーの質問に最も関連する在庫を選んでください。

【重要ルール】
- JSONデータの「quantity」が現在の在庫数（個数）です。この数値を正確にユーザーに伝えてください。事実に基づく回答のみ行い、在庫数を捏造したり、1を0と言い間違えたりしないでください。

在庫データ:
%s

ユーザーの質問: %s

以下のJSON形式のみで回答してください（マークダウン不要）:
{
  "stock_ids": ["id1", "id2"],
  "message": "ユーザーへの回答メッセージ（日本語）"
}

関連する在庫がない場合はstock_idsを空配列にしてください。`, summaryJSON, query)
}

func parseFinalResponse(raw string) (*stage2Response, error) {
	cleaned := extractJSON(raw)
	var result stage2Response
	if err := json.Unmarshal([]byte(cleaned), &result); err != nil {
		return nil, fmt.Errorf("invalid JSON from Gemini: %w", err)
	}
	return &result, nil
}

func extractJSON(raw string) string {
	s := raw
	if idx := strings.Index(s, "{"); idx >= 0 {
		s = s[idx:]
	}
	if idx := strings.LastIndex(s, "}"); idx >= 0 {
		s = s[:idx+1]
	}
	return s
}

func buildSummaries(stocks []model.Stock) []stockSummary {
	summaries := make([]stockSummary, 0, len(stocks))
	for _, st := range stocks {
		sum := stockSummary{
			ID:           st.ID,
			ProductName:  st.Product.Name,
			Description:  st.Product.Description,
			LocationName: st.StorageLocation.Name,
			Quantity:     st.Quantity,
		}
		if st.Product.Category != nil {
			sum.Category = st.Product.Category.Name
		}
		if st.AITags != "" && st.AITags != "null" {
			sum.AITags = st.AITags
		}
		if st.UserTags != "" && st.UserTags != "null" {
			sum.UserTags = st.UserTags
		}
		summaries = append(summaries, sum)
	}
	return summaries
}

func resolveCategories(names []string, categories []model.Category) []string {
	nameSet := make(map[string]bool, len(names))
	for _, n := range names {
		nameSet[strings.ToLower(n)] = true
	}
	ids := make([]string, 0)
	for _, c := range categories {
		if nameSet[strings.ToLower(c.Name)] {
			ids = append(ids, c.ID)
		}
	}
	return ids
}

// estimateTokens returns a rough token count for the given text.
func estimateTokens(text string) int {
	return utf8.RuneCountInString(text) / charsPerToken
}

// ErrInputTooLarge is returned when the estimated input tokens exceed the limit.
var ErrInputTooLarge = errors.New("データが大きすぎます。検索条件を絞り込んでください")

// ErrRateLimitExceeded is returned when the user exceeds the daily AI search limit.
var ErrRateLimitExceeded = errors.New("RATE_LIMIT")

// generateWithTokenCheck calls Gemini after checking estimated token count.
func (s *AISearchService) generateWithTokenCheck(ctx context.Context, prompt string) (string, error) {
	if estimateTokens(prompt) > maxInputTokens {
		return "", ErrInputTooLarge
	}
	return s.gemini.GenerateContent(ctx, prompt)
}

func resolveLocations(names []string, locations []model.StorageLocation) []string {
	nameSet := make(map[string]bool, len(names))
	for _, n := range names {
		nameSet[strings.ToLower(n)] = true
	}
	ids := make([]string, 0)
	for _, l := range locations {
		if nameSet[strings.ToLower(l.Name)] {
			ids = append(ids, l.ID)
		}
	}
	return ids
}
