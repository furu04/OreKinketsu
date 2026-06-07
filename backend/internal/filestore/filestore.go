package filestore

import (
	"bytes"
	"context"
	"errors"
	"io"
	"net/http"
)

const (
	MaxFileSize    int64 = 3 * 1024 * 1024          // 3MB per file
	MaxUserStorage int64 = 1 * 1024 * 1024 * 1024   // 1GB per user
)

// allowedMIMETypes maps MIME type to file extension.
// Only image types are permitted to prevent abuse.
var allowedMIMETypes = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/webp": ".webp",
	"image/gif":  ".gif",
}

// Backend is the interface for file storage backends.
type Backend interface {
	// Save writes r to storage under the given userID with the given extension.
	// Returns the public URL of the saved file.
	Save(ctx context.Context, userID, ext string, r io.Reader) (url string, err error)
	// Delete removes the file identified by url.
	Delete(ctx context.Context, url string) error
}

// ValidateAndDetect reads up to 512 bytes from r to detect the MIME type,
// validates it against the allowlist, and returns the extension plus a new
// reader that includes the already-read bytes.
func ValidateAndDetect(r io.Reader) (ext string, full io.Reader, err error) {
	buf := make([]byte, 512)
	n, readErr := r.Read(buf)
	if readErr != nil && !errors.Is(readErr, io.EOF) {
		return "", nil, readErr
	}
	buf = buf[:n]

	mimeType := http.DetectContentType(buf)
	// http.DetectContentType may return "image/jpeg; charset=..." — strip params
	for i := 0; i < len(mimeType); i++ {
		if mimeType[i] == ';' || mimeType[i] == ' ' {
			mimeType = mimeType[:i]
			break
		}
	}

	allowedExt, ok := allowedMIMETypes[mimeType]
	if !ok {
		return "", nil, errors.New("許可されていないファイル形式です。JPEG・PNG・WebP・GIFの画像のみアップロードできます")
	}

	return allowedExt, io.MultiReader(bytes.NewReader(buf), r), nil
}
