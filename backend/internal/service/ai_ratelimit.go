package service

import (
	"fmt"
	"sync"
	"time"
)

const aiSearchDailyLimit = 30

// AIRateLimiter tracks per-user daily AI search usage in memory.
type AIRateLimiter struct {
	mu    sync.Mutex
	usage map[string]*dailyUsage
}

type dailyUsage struct {
	date  string
	count int
}

// NewAIRateLimiter creates a new AIRateLimiter.
func NewAIRateLimiter() *AIRateLimiter {
	return &AIRateLimiter{usage: make(map[string]*dailyUsage)}
}

// Check returns an error if the user has exceeded the daily limit.
func (r *AIRateLimiter) Check(userID string) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	today := time.Now().Format("2006-01-02")
	u, ok := r.usage[userID]
	if !ok || u.date != today {
		return nil
	}
	if u.count >= aiSearchDailyLimit {
		return fmt.Errorf("1日のAI検索回数の上限（%d回）に達しました。明日またお試しください", aiSearchDailyLimit)
	}
	return nil
}

// Increment records one AI search usage for the user.
func (r *AIRateLimiter) Increment(userID string) {
	r.mu.Lock()
	defer r.mu.Unlock()

	today := time.Now().Format("2006-01-02")
	u, ok := r.usage[userID]
	if !ok || u.date != today {
		r.usage[userID] = &dailyUsage{date: today, count: 1}
		return
	}
	u.count++
}

// Remaining returns the number of AI searches remaining for the user today.
func (r *AIRateLimiter) Remaining(userID string) int {
	r.mu.Lock()
	defer r.mu.Unlock()

	today := time.Now().Format("2006-01-02")
	u, ok := r.usage[userID]
	if !ok || u.date != today {
		return aiSearchDailyLimit
	}
	return aiSearchDailyLimit - u.count
}
