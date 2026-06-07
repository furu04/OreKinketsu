package filestore

import (
	"context"
	"fmt"
	"io"
	"strings"

	gcs "cloud.google.com/go/storage"
	"github.com/google/uuid"
)

// GCSBackend stores files in a Google Cloud Storage bucket.
type GCSBackend struct {
	client  *gcs.Client
	bucket  string
	baseURL string // optional custom public URL; defaults to https://storage.googleapis.com/{bucket}
}

func NewGCSBackend(client *gcs.Client, bucket, baseURL string) *GCSBackend {
	return &GCSBackend{client: client, bucket: bucket, baseURL: baseURL}
}

func (b *GCSBackend) Save(ctx context.Context, userID, ext string, r io.Reader) (string, error) {
	key := fmt.Sprintf("uploads/%s/%s%s", userID, uuid.New().String(), ext)

	wc := b.client.Bucket(b.bucket).Object(key).NewWriter(ctx)
	if _, err := io.Copy(wc, r); err != nil {
		wc.Close()
		return "", fmt.Errorf("GCSへの書き込みに失敗しました: %w", err)
	}
	if err := wc.Close(); err != nil {
		return "", fmt.Errorf("GCSライターのクローズに失敗しました: %w", err)
	}

	return b.keyToURL(key), nil
}

func (b *GCSBackend) Delete(ctx context.Context, url string) error {
	key := b.urlToKey(url)
	if key == "" {
		return nil
	}
	err := b.client.Bucket(b.bucket).Object(key).Delete(ctx)
	if err == gcs.ErrObjectNotExist {
		return nil
	}
	return err
}

func (b *GCSBackend) keyToURL(key string) string {
	if b.baseURL != "" {
		return strings.TrimRight(b.baseURL, "/") + "/" + key
	}
	return fmt.Sprintf("https://storage.googleapis.com/%s/%s", b.bucket, key)
}

func (b *GCSBackend) urlToKey(url string) string {
	if b.baseURL != "" {
		prefix := strings.TrimRight(b.baseURL, "/") + "/"
		if strings.HasPrefix(url, prefix) {
			return url[len(prefix):]
		}
	}
	prefix := fmt.Sprintf("https://storage.googleapis.com/%s/", b.bucket)
	if strings.HasPrefix(url, prefix) {
		return url[len(prefix):]
	}
	return ""
}
