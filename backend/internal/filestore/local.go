package filestore

import (
	"context"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
)

// LocalBackend stores files on the local filesystem.
type LocalBackend struct {
	baseDir string // e.g. "uploads"
	baseURL string // e.g. "/uploads"
}

func NewLocalBackend(baseDir, baseURL string) *LocalBackend {
	return &LocalBackend{baseDir: baseDir, baseURL: baseURL}
}

func (b *LocalBackend) Save(ctx context.Context, userID, ext string, r io.Reader) (string, error) {
	dir := filepath.Join(b.baseDir, userID)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return "", fmt.Errorf("アップロードディレクトリの作成に失敗しました: %w", err)
	}

	filename := uuid.New().String() + ext
	dst := filepath.Join(dir, filename)

	f, err := os.Create(dst)
	if err != nil {
		return "", fmt.Errorf("ファイルの作成に失敗しました: %w", err)
	}
	defer f.Close()

	if _, err := io.Copy(f, r); err != nil {
		os.Remove(dst)
		return "", fmt.Errorf("ファイルの書き込みに失敗しました: %w", err)
	}

	return fmt.Sprintf("%s/%s/%s", strings.TrimRight(b.baseURL, "/"), userID, filename), nil
}

func (b *LocalBackend) Delete(ctx context.Context, url string) error {
	prefix := strings.TrimRight(b.baseURL, "/") + "/"
	if !strings.HasPrefix(url, prefix) {
		return nil
	}
	relPath := url[len(prefix):]
	fullPath := filepath.Join(b.baseDir, relPath)
	err := os.Remove(fullPath)
	if os.IsNotExist(err) {
		return nil
	}
	return err
}
