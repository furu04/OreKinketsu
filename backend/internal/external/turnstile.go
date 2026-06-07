package external

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const turnstileVerifyURL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

// TurnstileClient verifies Cloudflare Turnstile tokens.
type TurnstileClient struct {
	secretKey  string
	httpClient *http.Client
}

// NewTurnstileClient creates a new TurnstileClient. Returns nil if secretKey is empty.
func NewTurnstileClient(secretKey string) *TurnstileClient {
	if secretKey == "" {
		return nil
	}
	return &TurnstileClient{
		secretKey: secretKey,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

type turnstileResponse struct {
	Success bool     `json:"success"`
	Errors  []string `json:"error-codes"`
}

// Verify checks a Turnstile token. Returns nil if valid, error otherwise.
func (c *TurnstileClient) Verify(ctx context.Context, token, remoteIP string) error {
	form := url.Values{
		"secret":   {c.secretKey},
		"response": {token},
	}
	if remoteIP != "" {
		form.Set("remoteip", remoteIP)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, turnstileVerifyURL, strings.NewReader(form.Encode()))
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to verify turnstile token: %w", err)
	}
	defer resp.Body.Close()

	var result turnstileResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return fmt.Errorf("failed to decode turnstile response: %w", err)
	}

	if !result.Success {
		return fmt.Errorf("turnstile verification failed: %v", result.Errors)
	}

	return nil
}
