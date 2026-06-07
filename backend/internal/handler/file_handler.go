package handler

import (
	"log"
	"net/http"
	"os"
	"path/filepath"

	"ore-kinketsu-backend/internal/middleware"

	"github.com/gin-gonic/gin"
)

// FileHandler handles serving uploaded files.
type FileHandler struct {
	storageDir string
}

// NewFileHandler creates a new FileHandler.
func NewFileHandler(storageDir string) *FileHandler {
	return &FileHandler{
		storageDir: storageDir,
	}
}

// ServeFile serves a file from the uploads directory.
// GET /uploads/:filename
func (h *FileHandler) ServeFile(c *gin.Context) {
	filename := c.Param("filename")
	log.Printf("FileHandler: Request for %s", filename)
	if filename == "" {
		middleware.RespondError(c, http.StatusBadRequest, "INVALID_FILENAME", "filename is required")
		return
	}

	// Clean the filename to prevent directory traversal
	cleanedFilename := filepath.Base(filename)
	if cleanedFilename != filename {
		log.Printf("FileHandler: Invalid filename %s", filename)
		middleware.RespondError(c, http.StatusBadRequest, "INVALID_FILENAME", "invalid filename")
		return
	}

	fullPath := filepath.Join(h.storageDir, cleanedFilename)
	log.Printf("FileHandler: Serving from %s", fullPath)

	// Check if file exists and is not a directory
	info, err := os.Stat(fullPath)
	if err != nil {
		if os.IsNotExist(err) {
			log.Printf("FileHandler: File not found: %s", fullPath)
			middleware.RespondError(c, http.StatusNotFound, "FILE_NOT_FOUND", "file not found")
		} else {
			log.Printf("FileHandler: OS error: %v", err)
			middleware.RespondError(c, http.StatusInternalServerError, "FILE_ERROR", err.Error())
		}
		return
	}

	if info.IsDir() {
		log.Printf("FileHandler: Requested path is a directory: %s", fullPath)
		middleware.RespondError(c, http.StatusNotFound, "FILE_NOT_FOUND", "file not found")
		return
	}

	c.File(fullPath)
}
