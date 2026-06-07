package router

import (
	"context"
	"log"

	"ore-kinketsu-backend/internal/config"
	"ore-kinketsu-backend/internal/external"
	"ore-kinketsu-backend/internal/filestore"
	"ore-kinketsu-backend/internal/handler"
	mw "ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/repository"
	"ore-kinketsu-backend/internal/service"

	gcs "cloud.google.com/go/storage"
	"github.com/aws/aws-sdk-go-v2/aws"
	awsconfig "github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/gin-gonic/gin"
	"google.golang.org/api/option"
	"gorm.io/gorm"
)

// Setup initializes all dependencies and returns a configured Gin engine.
func Setup(cfg *config.Config, db *gorm.DB) *gin.Engine {
	r := gin.Default()

	// Middleware
	r.Use(mw.ErrorMiddleware())
	r.Use(mw.CORSMiddleware(cfg.CORSOrigin))

	// Static file serving for local uploads moved to protected routes

	// --- Repositories ---
	userRepo := repository.NewUserRepository(db)
	groupRepo := repository.NewGroupRepository(db)
	productRepo := repository.NewProductRepository(db)
	stockRepo := repository.NewStockRepository(db)
	categoryRepo := repository.NewCategoryRepository(db)
	expenseRepo := repository.NewExpenseRepository(db)
	locationRepo := repository.NewStorageLocationRepository(db)

	// --- External clients ---
	geminiClient := external.NewGeminiClient(cfg.GeminiAPIKey, cfg.GeminiModel)
	turnstileClient := external.NewTurnstileClient(cfg.TurnstileSecretKey)

	// --- Storage backend ---
	_ = newStorageBackend(cfg)

	// --- Services ---
	authService := service.NewAuthService(userRepo, cfg)
	userService := service.NewUserService(userRepo)
	groupService := service.NewGroupService(groupRepo)
	productService := service.NewProductService(productRepo)
	categoryService := service.NewCategoryService(categoryRepo)
	expenseService := service.NewExpenseService(expenseRepo)
	locationService := service.NewStorageLocationService(locationRepo)
	aiTaggingService := service.NewAITaggingService(geminiClient, categoryRepo, stockRepo, productRepo)
	stockService := service.NewStockService(stockRepo, productRepo, locationRepo, aiTaggingService)
	aiSearchService := service.NewAISearchService(stockRepo, locationRepo, categoryRepo, geminiClient)
	aiRateLimiter := service.NewAIRateLimiter()

	// --- Handlers ---
	authHandler := handler.NewAuthHandler(authService, cfg, turnstileClient)
	userHandler := handler.NewUserHandler(userService)
	groupHandler := handler.NewGroupHandler(groupService)
	productHandler := handler.NewProductHandler(productService, groupService, userService, cfg)
	stockHandler := handler.NewStockHandler(stockService, groupService)
	categoryHandler := handler.NewCategoryHandler(categoryService, groupService)
	expenseHandler := handler.NewExpenseHandler(expenseService, groupService)
	locationHandler := handler.NewStorageLocationHandler(locationService, groupService)
	aiSearchHandler := handler.NewAISearchHandler(aiSearchService, groupService, aiRateLimiter)
	storageDir := cfg.StorageLocalDir
	if storageDir == "" {
		storageDir = "uploads"
	}
	fileHandler := handler.NewFileHandler(storageDir)

	// --- Routes ---
	api := r.Group("/api/v1")

	// Uploads (protected, placed here to be at the root /uploads/:filename)
	r.Group("/").Use(mw.AuthMiddleware(authService)).GET("/uploads/:filename", fileHandler.ServeFile)

	// Auth (public)
	auth := api.Group("/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)
		auth.POST("/refresh", authHandler.Refresh)
		auth.POST("/logout", authHandler.Logout)
	}

	// Protected routes
	protected := api.Group("")
	protected.Use(mw.AuthMiddleware(authService))
	{
		// Users
		users := protected.Group("/users")
		{
			users.GET("/me", userHandler.GetProfile)
			users.PUT("/me", userHandler.UpdateProfile)
		}

		// Products (search is global, registration is per-group)
		products := protected.Group("/products")
		{
			products.GET("/search", productHandler.SearchByText)
		}

		// All locations across all user's groups
		protected.GET("/locations", locationHandler.ListAllLocations)

		// Groups
		groups := protected.Group("/groups")
		{
			groups.POST("", groupHandler.CreateGroup)
			groups.GET("", groupHandler.ListGroups)
			groups.POST("/join", groupHandler.JoinGroup)
			groups.GET("/:gid", groupHandler.GetGroup)
			groups.PUT("/:gid", groupHandler.UpdateGroup)
			groups.DELETE("/:gid", groupHandler.DeleteGroup)
			groups.POST("/:gid/invite", groupHandler.RegenerateInvite)
			groups.GET("/:gid/requests", groupHandler.ListRequests)
			groups.PUT("/:gid/requests/:uid/approve", groupHandler.ApproveRequest)
			groups.PUT("/:gid/requests/:uid/reject", groupHandler.RejectRequest)
			groups.GET("/:gid/members", groupHandler.ListMembers)
			groups.DELETE("/:gid/members/:uid", groupHandler.RemoveMember)

			// Group-scoped resources
			groups.POST("/:gid/products", productHandler.ManualRegister)
			groups.POST("/:gid/products/image", productHandler.ImageRegister)
			groups.PUT("/:gid/products/:pid", productHandler.UpdateProduct)

			// Storage locations
			groups.POST("/:gid/locations", locationHandler.CreateLocation)
			groups.GET("/:gid/locations", locationHandler.ListLocations)
			groups.GET("/:gid/locations/:lid", locationHandler.GetLocation)
			groups.PUT("/:gid/locations/:lid", locationHandler.UpdateLocation)
			groups.DELETE("/:gid/locations/:lid", locationHandler.DeleteLocation)

			// Stocks (group-wide)
			groups.GET("/:gid/stocks", stockHandler.ListGroupStocks)

			// Stocks (location-scoped)
			groups.GET("/:gid/locations/:lid/stocks", stockHandler.ListLocationStocks)
			groups.GET("/:gid/locations/:lid/stocks/:sid", stockHandler.GetStock)
			groups.POST("/:gid/locations/:lid/stocks", stockHandler.AddStock)
			groups.PUT("/:gid/locations/:lid/stocks/:sid", stockHandler.UpdateStock)
			groups.POST("/:gid/locations/:lid/stocks/:sid/purchase", stockHandler.Purchase)
			groups.POST("/:gid/locations/:lid/stocks/:sid/consume", stockHandler.Consume)
			groups.POST("/:gid/locations/:lid/stocks/:sid/move", stockHandler.MoveStock)
			groups.DELETE("/:gid/locations/:lid/stocks/:sid", stockHandler.DeleteStock)
			groups.GET("/:gid/locations/:lid/stocks/:sid/history", stockHandler.GetHistory)
			groups.DELETE("/:gid/locations/:lid/stocks/:sid/history/:hid", stockHandler.DeleteHistory)

			// Categories
			groups.GET("/:gid/categories", categoryHandler.ListCategories)
			groups.POST("/:gid/categories", categoryHandler.CreateCategory)
			groups.PUT("/:gid/categories/:cid", categoryHandler.UpdateCategory)
			groups.DELETE("/:gid/categories/:cid", categoryHandler.DeleteCategory)

			// Expenses
			groups.GET("/:gid/expenses/monthly", expenseHandler.MonthlySummary)
			groups.GET("/:gid/expenses/by-category", expenseHandler.ByCategory)
			groups.GET("/:gid/expenses/by-user", expenseHandler.ByUser)

			// AI Search
			groups.POST("/:gid/ai-search", aiSearchHandler.Search)
		}
	}

	return r
}

// newStorageBackend builds the configured storage backend.
// Defaults to local if STORAGE_BACKEND is unset or unrecognized.
func newStorageBackend(cfg *config.Config) filestore.Backend {
	switch cfg.StorageBackend {
	case "s3":
		if cfg.S3Bucket == "" {
			log.Fatal("STORAGE_BACKEND=s3 requires S3_BUCKET to be set")
		}
		opts := []func(*awsconfig.LoadOptions) error{
			awsconfig.WithRegion(cfg.S3Region),
		}
		if cfg.S3AccessKeyID != "" && cfg.S3SecretAccessKey != "" {
			opts = append(opts, awsconfig.WithCredentialsProvider(
				credentials.NewStaticCredentialsProvider(cfg.S3AccessKeyID, cfg.S3SecretAccessKey, ""),
			))
		}
		awsCfg, err := awsconfig.LoadDefaultConfig(context.Background(), opts...)
		if err != nil {
			log.Fatalf("failed to load AWS config: %v", err)
		}
		s3Opts := []func(*s3.Options){}
		if cfg.S3Endpoint != "" {
			s3Opts = append(s3Opts, func(o *s3.Options) {
				o.BaseEndpoint = aws.String(cfg.S3Endpoint)
				o.UsePathStyle = true
			})
		}
		client := s3.NewFromConfig(awsCfg, s3Opts...)
		log.Printf("storage: using S3 bucket %s", cfg.S3Bucket)
		return filestore.NewS3Backend(client, cfg.S3Bucket, cfg.S3BaseURL)

	case "gcs":
		if cfg.GCSBucket == "" {
			log.Fatal("STORAGE_BACKEND=gcs requires GCS_BUCKET to be set")
		}
		var gcsOpts []option.ClientOption
		client, err := gcs.NewClient(context.Background(), gcsOpts...)
		if err != nil {
			log.Fatalf("failed to create GCS client: %v", err)
		}
		log.Printf("storage: using GCS bucket %s", cfg.GCSBucket)
		return filestore.NewGCSBackend(client, cfg.GCSBucket, cfg.GCSBaseURL)

	default:
		dir := cfg.StorageLocalDir
		if dir == "" {
			dir = "uploads"
		}
		log.Printf("storage: using local directory %s", dir)
		baseURL := "/uploads"
		return filestore.NewLocalBackend(dir, baseURL)
	}
}
