package config

import (
	"fmt"
	"log"
	"os"
	"time"

	"github.com/joho/godotenv"
)

// Config holds all configuration for the application.
type Config struct {
	Port             string
	DBDriver         string
	DBDsn            string
	JWTSecret        string
	JWTAccessExpiry  time.Duration
	JWTRefreshExpiry time.Duration
	GeminiAPIKey     string
	GeminiModel      string
	CORSOrigin         string
	TurnstileSecretKey string
	SecureCookie       bool // true in production to send cookies only over HTTPS

	// Storage backend: "local" (default), "s3", or "gcs"
	StorageBackend  string
	StorageLocalDir string // local: directory to store uploads (default "uploads")
	// S3 (optional)
	S3AccessKeyID     string
	S3SecretAccessKey string
	S3Region          string
	S3Bucket          string
	S3Endpoint        string // optional, for S3-compatible endpoints
	S3BaseURL         string // optional, custom public URL
	// GCS (optional)
	GCSBucket  string
	GCSBaseURL string // optional, custom public URL

	// Storage limits
	MaxFileSize     int64
	MaxTotalStorage int64
}

// LoadConfig reads configuration from .env file and environment variables.
func LoadConfig() *Config {
	// Load .env file if it exists (ignore error if not found)
	_ = godotenv.Load()

	cfg := &Config{
		Port:         getEnv("PORT", "8081"),
		DBDriver:     getEnv("DB_DRIVER", "sqlite"),
		DBDsn:        getEnv("DB_DSN", "ore-kinketsu.db"),
		JWTSecret:    requireEnv("JWT_SECRET"),
		GeminiAPIKey: getEnv("GEMINI_API_KEY", ""),
		GeminiModel:  getEnv("GEMINI_MODEL", ""),
		CORSOrigin:         getEnv("CORS_ORIGIN", "http://localhost:5173"),
		TurnstileSecretKey: getEnv("TURNSTILE_SECRET_KEY", ""),
		SecureCookie:       getEnv("SECURE_COOKIE", "false") == "true",
		StorageBackend:    getEnv("STORAGE_BACKEND", "local"),
		StorageLocalDir:   getEnv("STORAGE_LOCAL_DIR", "uploads"),
		S3AccessKeyID:     getEnv("AWS_ACCESS_KEY_ID", ""),
		S3SecretAccessKey: getEnv("AWS_SECRET_ACCESS_KEY", ""),
		S3Region:          getEnv("AWS_REGION", ""),
		S3Bucket:          getEnv("S3_BUCKET", ""),
		S3Endpoint:        getEnv("S3_ENDPOINT", ""),
		S3BaseURL:         getEnv("S3_BASE_URL", ""),
		GCSBucket:         getEnv("GCS_BUCKET", ""),
		GCSBaseURL:        getEnv("GCS_BASE_URL", ""),
	}

	cfg.JWTAccessExpiry = parseDuration(getEnv("JWT_ACCESS_EXPIRY", "15m"), 15*time.Minute)
	cfg.JWTRefreshExpiry = parseDuration(getEnv("JWT_REFRESH_EXPIRY", "168h"), 168*time.Hour)

	cfg.MaxFileSize = parseSize(getEnv("UPLOAD_MAX_FILE_SIZE", "5MB"), 5*1024*1024)
	cfg.MaxTotalStorage = parseSize(getEnv("UPLOAD_MAX_TOTAL_STORAGE_PER_USER", "100MB"), 100*1024*1024)

	return cfg
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func requireEnv(key string) string {
	v := os.Getenv(key)
	if v == "" {
		log.Fatalf("Required environment variable %s is not set", key)
	}
	return v
}

func parseDuration(s string, fallback time.Duration) time.Duration {
	d, err := time.ParseDuration(s)
	if err != nil {
		return fallback
	}
	return d
}

func parseSize(s string, fallback int64) int64 {
	if s == "" {
		return fallback
	}

	var size float64
	var unit string
	n, err := fmt.Sscanf(s, "%f%s", &size, &unit)
	if err != nil || n < 1 {
		return fallback
	}

	if n == 1 {
		return int64(size)
	}

	multiplier := int64(1)
	switch unit {
	case "KB", "K", "kb":
		multiplier = 1024
	case "MB", "M", "mb":
		multiplier = 1024 * 1024
	case "GB", "G", "gb":
		multiplier = 1024 * 1024 * 1024
	}

	return int64(size * float64(multiplier))
}
