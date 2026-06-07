package middleware

import (
	"log"
	"net/http"
	"strings"

	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
)

// AuthMiddleware creates a JWT authentication middleware.
func AuthMiddleware(authService *service.AuthService) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		var token string

		if authHeader != "" {
			parts := strings.SplitN(authHeader, " ", 2)
			if len(parts) == 2 && parts[0] == "Bearer" {
				token = parts[1]
			}
		}

		// Fallback to "token" query parameter (useful for <img> tags)
		if token == "" {
			token = c.Query("token")
			if token != "" {
				log.Printf("Auth: Using token from query parameter")
			}
		}

		if token == "" {
			log.Printf("Auth: No token found in header or query")
			c.JSON(http.StatusUnauthorized, gin.H{
				"error": gin.H{
					"code":    "UNAUTHORIZED",
					"message": "Authorization header or token query parameter is required",
				},
			})
			c.Abort()
			return
		}

		claims, err := authService.ValidateToken(token)
		if err != nil {
			log.Printf("Auth: Token validation failed: %v", err)
			c.JSON(http.StatusUnauthorized, gin.H{
				"error": gin.H{
					"code":    "UNAUTHORIZED",
					"message": "Invalid or expired token",
				},
			})
			c.Abort()
			return
		}

		// Check token type is "access"
		tokenType, _ := claims["type"].(string)
		if tokenType != "access" {
			log.Printf("Auth: Invalid token type: %s", tokenType)
			c.JSON(http.StatusUnauthorized, gin.H{
				"error": gin.H{
					"code":    "UNAUTHORIZED",
					"message": "Invalid token type",
				},
			})
			c.Abort()
			return
		}

		userID, _ := claims["sub"].(string)
		log.Printf("Auth: Success for user %s", userID)
		c.Set("userID", userID)
		c.Next()
	}
}
