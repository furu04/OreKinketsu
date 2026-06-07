package service

import (
	"errors"

	"ore-kinketsu-backend/internal/model"
	"ore-kinketsu-backend/internal/repository"
)

// UserService handles user-related business logic.
type UserService struct {
	userRepo *repository.UserRepository
}

// NewUserService creates a new UserService.
func NewUserService(userRepo *repository.UserRepository) *UserService {
	return &UserService{userRepo: userRepo}
}

// GetProfile returns the user profile.
func (s *UserService) GetProfile(userID string) (*model.User, error) {
	user, err := s.userRepo.FindByID(userID)
	if err != nil {
		return nil, errors.New("user not found")
	}
	return user, nil
}

// UpdateProfile updates the user's display name.
func (s *UserService) UpdateProfile(userID, displayName string) (*model.User, error) {
	user, err := s.userRepo.FindByID(userID)
	if err != nil {
		return nil, errors.New("user not found")
	}

	if displayName != "" {
		user.DisplayName = displayName
	}

	if err := s.userRepo.Update(user); err != nil {
		return nil, err
	}

	return user, nil
}

// GetStorageBytes returns the current storage usage for a user.
func (s *UserService) GetStorageBytes(userID string) (int64, error) {
	return s.userRepo.GetStorageBytes(userID)
}

// AddStorageBytes adds delta to the user's storage usage.
func (s *UserService) AddStorageBytes(userID string, delta int64) error {
	return s.userRepo.AddStorageBytes(userID, delta)
}
