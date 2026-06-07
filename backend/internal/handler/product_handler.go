package handler

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"

	"ore-kinketsu-backend/internal/config"
	"ore-kinketsu-backend/internal/middleware"
	"ore-kinketsu-backend/internal/service"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// ProductHandler handles product-related endpoints.
type ProductHandler struct {
	productService *service.ProductService
	groupService   *service.GroupService
	userService    *service.UserService
	cfg            *config.Config
}

// NewProductHandler creates a new ProductHandler.
func NewProductHandler(
	productService *service.ProductService,
	groupService *service.GroupService,
	userService *service.UserService,
	cfg *config.Config,
) *ProductHandler {
	return &ProductHandler{
		productService: productService,
		groupService:   groupService,
		userService:    userService,
		cfg:            cfg,
	}
}

type manualProductRequest struct {
	Name        string  `json:"name" binding:"required"`
	Description string  `json:"description"`
	ImageURL    string  `json:"image_url"`
	CategoryID  *string `json:"category_id"`
}

type imageProductRequest struct {
	ImageURL string `json:"image_url" binding:"required"`
}

// SearchByText searches products by text.
// GET /api/v1/products/search?q=
func (h *ProductHandler) SearchByText(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "search query is required")
		return
	}

	products, err := h.productService.SearchByText(query)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "SEARCH_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"products": products})
}

// ManualRegister registers a product manually (with optional image upload).
// POST /api/v1/groups/:gid/products
func (h *ProductHandler) ManualRegister(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	// Handle both JSON and multipart/form-data
	contentType := c.ContentType()
	var name, description, imageURL string
	var categoryID *string

	if contentType == "application/json" {
		// Parse JSON request
		var req manualProductRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
			return
		}
		name = req.Name
		description = req.Description
		imageURL = req.ImageURL
		categoryID = req.CategoryID
	} else {
		// Parse multipart/form-data request
		name = c.PostForm("name")
		description = c.PostForm("description")
		imageURL = c.PostForm("image_url")

		categoryIDStr := c.PostForm("category_id")
		if categoryIDStr != "" {
			categoryID = &categoryIDStr
		}

		if name == "" {
			middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "product name is required")
			return
		}

		// Handle image file upload
		file, err := c.FormFile("image")
		if err == nil && file != nil {
			// Check file size limit
			if file.Size > h.cfg.MaxFileSize {
				middleware.RespondError(c, http.StatusRequestEntityTooLarge, "FILE_TOO_LARGE", fmt.Sprintf("file size exceeds limit of %d bytes", h.cfg.MaxFileSize))
				return
			}

			// Check total storage limit
			currentUsage, err := h.userService.GetStorageBytes(userID)
			if err != nil {
				middleware.RespondError(c, http.StatusInternalServerError, "STORAGE_ERROR", "failed to check storage usage")
				return
			}
			if currentUsage+file.Size > h.cfg.MaxTotalStorage {
				middleware.RespondError(c, http.StatusForbidden, "STORAGE_LIMIT_EXCEEDED", "total storage limit exceeded")
				return
			}

			// Create storage directory if it doesn't exist
			storageDir := h.cfg.StorageLocalDir
			if err := os.MkdirAll(storageDir, 0755); err != nil {
				middleware.RespondError(c, http.StatusInternalServerError, "UPLOAD_ERROR", "failed to create storage directory")
				return
			}

			// Generate unique filename
			ext := filepath.Ext(file.Filename)
			filename := fmt.Sprintf("%s%s", uuid.New().String(), ext)
			filepath := filepath.Join(storageDir, filename)

			// Save file
			if err := c.SaveUploadedFile(file, filepath); err != nil {
				middleware.RespondError(c, http.StatusInternalServerError, "UPLOAD_ERROR", "failed to save image")
				return
			}

			// Update user storage usage
			if err := h.userService.AddStorageBytes(userID, file.Size); err != nil {
				log.Printf("Failed to update storage usage for user %s: %v", userID, err)
			}

			// Set imageURL to the path that will be served
			imageURL = fmt.Sprintf("/uploads/%s", filename)
		}
	}

	if name == "" {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "product name is required")
		return
	}

	product, err := h.productService.ManualRegister(name, description, imageURL, categoryID)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "CREATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"product": product})
}

// ImageRegister registers a product from an image.
// POST /api/v1/groups/:gid/products/image
func (h *ProductHandler) ImageRegister(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	var req imageProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
		return
	}

	product, err := h.productService.ImageRegister(req.ImageURL)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "CREATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusCreated, gin.H{"product": product})
}

type updateProductRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

// UpdateProduct updates a product (name, description, image).
// PUT /api/v1/groups/:gid/products/:pid
func (h *ProductHandler) UpdateProduct(c *gin.Context) {
	userID := c.GetString("userID")
	groupID := c.Param("gid")
	productID := c.Param("pid")

	if err := h.groupService.CheckMembership(groupID, userID); err != nil {
		middleware.RespondError(c, http.StatusForbidden, "ACCESS_DENIED", err.Error())
		return
	}

	// Handle both JSON and multipart/form-data
	contentType := c.ContentType()
	var name, description, imageURL string

	if contentType == "application/json" {
		// Parse JSON request
		var req updateProductRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			middleware.RespondError(c, http.StatusBadRequest, "VALIDATION_ERROR", err.Error())
			return
		}
		name = req.Name
		description = req.Description
	} else {
		// Parse multipart/form-data request
		name = c.PostForm("name")
		description = c.PostForm("description")

		// Handle image file upload
		file, err := c.FormFile("image")
		if err == nil && file != nil {
			// Check file size limit
			if file.Size > h.cfg.MaxFileSize {
				middleware.RespondError(c, http.StatusRequestEntityTooLarge, "FILE_TOO_LARGE", fmt.Sprintf("file size exceeds limit of %d bytes", h.cfg.MaxFileSize))
				return
			}

			// Check total storage limit
			currentUsage, err := h.userService.GetStorageBytes(userID)
			if err != nil {
				middleware.RespondError(c, http.StatusInternalServerError, "STORAGE_ERROR", "failed to check storage usage")
				return
			}
			if currentUsage+file.Size > h.cfg.MaxTotalStorage {
				middleware.RespondError(c, http.StatusForbidden, "STORAGE_LIMIT_EXCEEDED", "total storage limit exceeded")
				return
			}

			// Create storage directory if it doesn't exist
			storageDir := h.cfg.StorageLocalDir
			if err := os.MkdirAll(storageDir, 0755); err != nil {
				middleware.RespondError(c, http.StatusInternalServerError, "UPLOAD_ERROR", "failed to create storage directory")
				return
			}

			// Generate unique filename
			ext := filepath.Ext(file.Filename)
			filename := fmt.Sprintf("%s%s", uuid.New().String(), ext)
			filepath := filepath.Join(storageDir, filename)

			// Save file
			if err := c.SaveUploadedFile(file, filepath); err != nil {
				middleware.RespondError(c, http.StatusInternalServerError, "UPLOAD_ERROR", "failed to save image")
				return
			}

			// Update user storage usage
			if err := h.userService.AddStorageBytes(userID, file.Size); err != nil {
				log.Printf("Failed to update storage usage for user %s: %v", userID, err)
			}

			// Set imageURL to the path that will be served
			imageURL = fmt.Sprintf("/uploads/%s", filename)
		}
	}

	// Only update fields that were provided
	product, err := h.productService.UpdateProduct(c.Request.Context(), productID, name, description, imageURL)
	if err != nil {
		middleware.RespondError(c, http.StatusInternalServerError, "UPDATE_ERROR", err.Error())
		return
	}

	c.JSON(http.StatusOK, gin.H{"product": product})
}
