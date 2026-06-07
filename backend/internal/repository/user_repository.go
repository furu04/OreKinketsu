package repository

import (
	"ore-kinketsu-backend/internal/model"

	"gorm.io/gorm"
)


// UserRepository handles database operations for users.
type UserRepository struct {
	db *gorm.DB
}

// NewUserRepository creates a new UserRepository.
func NewUserRepository(db *gorm.DB) *UserRepository {
	return &UserRepository{db: db}
}

// Create inserts a new user.
func (r *UserRepository) Create(user *model.User) error {
	return r.db.Create(user).Error
}

// FindByID finds a user by ID.
func (r *UserRepository) FindByID(id string) (*model.User, error) {
	var user model.User
	if err := r.db.Where("id = ?", id).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

// FindByEmail finds a user by email.
func (r *UserRepository) FindByEmail(email string) (*model.User, error) {
	var user model.User
	if err := r.db.Where("email = ?", email).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

// Update updates user fields.
func (r *UserRepository) Update(user *model.User) error {
	return r.db.Save(user).Error
}

// AddStorageBytes atomically adjusts the storage_bytes_used for a user by delta.
// Use a negative delta to reduce usage (e.g. on file deletion).
func (r *UserRepository) AddStorageBytes(userID string, delta int64) error {
	return r.db.Model(&model.User{}).
		Where("id = ?", userID).
		UpdateColumn("storage_bytes_used", gorm.Expr("storage_bytes_used + ?", delta)).Error
}

// GetStorageBytes returns the current storage_bytes_used for a user.
func (r *UserRepository) GetStorageBytes(userID string) (int64, error) {
	var user model.User
	if err := r.db.Select("storage_bytes_used").Where("id = ?", userID).First(&user).Error; err != nil {
		return 0, err
	}
	return user.StorageBytesUsed, nil
}
