package handler

import (
	"net/http"

	"ore-kinketsu-backend/internal/config"
	"ore-kinketsu-backend/internal/external"
	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// AuthHandler handles authentication endpoints.
type AuthHandler struct {
	authService *service.AuthService
	cfg         *config.Config
	turnstile   *external.TurnstileClient
}

// NewAuthHandler creates a new AuthHandler.
func NewAuthHandler(authService *service.AuthService, cfg *config.Config, turnstile *external.TurnstileClient) *AuthHandler {
	return &AuthHandler{authService: authService, cfg: cfg, turnstile: turnstile}
}

type registerRequest struct {
	Email          string `json:"email" binding:"required,email"`
	Password       string `json:"password" binding:"required,min=6"`
	DisplayName    string `json:"display_name" binding:"required"`
	TurnstileToken string `json:"turnstile_token"`
}

type loginRequest struct {
	Email          string `json:"email" binding:"required,email"`
	Password       string `json:"password" binding:"required"`
	TurnstileToken string `json:"turnstile_token"`
}

// verifyTurnstile checks the Turnstile token if the client is configured.
func (h *AuthHandler) verifyTurnstile(c *gin.Context, token string) bool {
	if h.turnstile == nil {
		return true // Turnstile not configured, skip verification
	}
	if token == "" {
		middleware.RespondError(c, http.StatusBadRequest, "TURNSTILE_ERROR", "認証チャレンジを完了してください")
		return false
	}
	if err := h.turnstile.Verify(c.Request.Context(), token, c.ClientIP()); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "TURNSTILE_ERROR", "認証チャレンジの検証に失敗しました")
		return false
	}
	return true
}

// setRefreshTokenCookie sets the refresh token as an HttpOnly cookie.
func (h *AuthHandler) setRefreshTokenCookie(c *gin.Context, refreshToken string) {
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(
		"refresh_token",
		refreshToken,
		int(h.cfg.JWTRefreshExpiry.Seconds()), // maxAge
		"/api/v1/auth",                         // path — cookieはauthエンドポイントのみに送信
		"",                                     // domain
		h.cfg.SecureCookie,                     // secure — SECURE_COOKIE env で制御
		true,                                   // httpOnly
	)
}

// clearRefreshTokenCookie clears the refresh token cookie.
func (h *AuthHandler) clearRefreshTokenCookie(c *gin.Context) {
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(
		"refresh_token",
		"",
		-1,
		"/api/v1/auth",
		"",
		h.cfg.SecureCookie,
		true,
	)
}

// Register handles user registration.
// POST /api/v1/auth/register
func (h *AuthHandler) Register(c *gin.Context) {
	var req registerRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	if !h.verifyTurnstile(c, req.TurnstileToken) {
		return
	}

	user, err := h.authService.Register(req.Email, req.Password, req.DisplayName)
	if err != nil {
		middleware.RespondError(c, http.StatusConflict, "REGISTER_ERROR", err.Error())
		return
	}

	tokens, err := h.authService.Login(req.Email, req.Password)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "AUTH_ERROR", err.Error())
		return
	}

	h.setRefreshTokenCookie(c, tokens.RefreshToken)

	c.JSON(http.StatusCreated, gin.H{
		"user":         user,
		"access_token": tokens.AccessToken,
		"expires_in":   tokens.ExpiresIn,
	})
}

// Login handles user authentication.
// POST /api/v1/auth/login
func (h *AuthHandler) Login(c *gin.Context) {
	var req loginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	if !h.verifyTurnstile(c, req.TurnstileToken) {
		return
	}

	tokens, err := h.authService.Login(req.Email, req.Password)
	if err != nil {
		middleware.RespondError(c, http.StatusUnauthorized, "AUTH_ERROR", err.Error())
		return
	}

	h.setRefreshTokenCookie(c, tokens.RefreshToken)

	c.JSON(http.StatusOK, gin.H{
		"access_token": tokens.AccessToken,
		"expires_in":   tokens.ExpiresIn,
	})
}

// Refresh handles token refresh.
// POST /api/v1/auth/refresh
func (h *AuthHandler) Refresh(c *gin.Context) {
	refreshToken, err := c.Cookie("refresh_token")
	if err != nil {
		middleware.RespondError(c, http.StatusUnauthorized, "AUTH_ERROR", "refresh token not found")
		return
	}

	tokens, err := h.authService.RefreshToken(refreshToken)
	if err != nil {
		h.clearRefreshTokenCookie(c)
		middleware.RespondError(c, http.StatusUnauthorized, "AUTH_ERROR", err.Error())
		return
	}

	h.setRefreshTokenCookie(c, tokens.RefreshToken)

	c.JSON(http.StatusOK, gin.H{
		"access_token": tokens.AccessToken,
		"expires_in":   tokens.ExpiresIn,
	})
}

// Logout clears the refresh token cookie.
// POST /api/v1/auth/logout
func (h *AuthHandler) Logout(c *gin.Context) {
	h.clearRefreshTokenCookie(c)
	c.JSON(http.StatusOK, gin.H{"message": "logged out"})
}
