package filestore

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"strings"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/google/uuid"
)

// S3Backend stores files in an AWS S3 (or compatible) bucket.
type S3Backend struct {
	client  *s3.Client
	bucket  string
	baseURL string // optional custom public URL; defaults to https://{bucket}.s3.amazonaws.com
}

func NewS3Backend(client *s3.Client, bucket, baseURL string) *S3Backend {
	return &S3Backend{client: client, bucket: bucket, baseURL: baseURL}
}

func (b *S3Backend) Save(ctx context.Context, userID, ext string, r io.Reader) (string, error) {
	key := fmt.Sprintf("uploads/%s/%s%s", userID, uuid.New().String(), ext)

	data, err := io.ReadAll(r)
	if err != nil {
		return "", fmt.Errorf("ファイルの読み込みに失敗しました: %w", err)
	}

	_, err = b.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket: aws.String(b.bucket),
		Key:    aws.String(key),
		Body:   bytes.NewReader(data),
	})
	if err != nil {
		return "", fmt.Errorf("S3へのアップロードに失敗しました: %w", err)
	}

	return b.keyToURL(key), nil
}

func (b *S3Backend) Delete(ctx context.Context, url string) error {
	key := b.urlToKey(url)
	if key == "" {
		return nil
	}
	_, err := b.client.DeleteObject(ctx, &s3.DeleteObjectInput{
		Bucket: aws.String(b.bucket),
		Key:    aws.String(key),
	})
	return err
}

func (b *S3Backend) keyToURL(key string) string {
	if b.baseURL != "" {
		return strings.TrimRight(b.baseURL, "/") + "/" + key
	}
	return fmt.Sprintf("https://%s.s3.amazonaws.com/%s", b.bucket, key)
}

func (b *S3Backend) urlToKey(url string) string {
	if b.baseURL != "" {
		prefix := strings.TrimRight(b.baseURL, "/") + "/"
		if strings.HasPrefix(url, prefix) {
			return url[len(prefix):]
		}
	}
	prefix := fmt.Sprintf("https://%s.s3.amazonaws.com/", b.bucket)
	if strings.HasPrefix(url, prefix) {
		return url[len(prefix):]
	}
	return ""
}
