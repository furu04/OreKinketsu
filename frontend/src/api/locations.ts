import { apiClient } from './client'
import type { StorageLocation } from '@/types'

export const locationApi = {
  async getLocations(groupId: string): Promise<StorageLocation[]> {
    const res = await apiClient<{ locations: StorageLocation[] }>(`/groups/${groupId}/locations`)
    return res.locations ?? []
  },

  async getAllLocations(): Promise<StorageLocation[]> {
    const res = await apiClient<{ locations: StorageLocation[] }>('/locations')
    return res.locations ?? []
  },

  async getLocation(groupId: string, locationId: string): Promise<StorageLocation> {
    const res = await apiClient<{ location: StorageLocation }>(`/groups/${groupId}/locations/${locationId}`)
    return res.location
  },

  async createLocation(groupId: string, name: string, description = ''): Promise<StorageLocation> {
    const res = await apiClient<{ location: StorageLocation }>(`/groups/${groupId}/locations`, {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    })
    return res.location
  },

  async updateLocation(groupId: string, locationId: string, name: string, description = ''): Promise<StorageLocation> {
    const res = await apiClient<{ location: StorageLocation }>(`/groups/${groupId}/locations/${locationId}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    })
    return res.location
  },

  async deleteLocation(groupId: string, locationId: string): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/locations/${locationId}`, {
      method: 'DELETE',
    })
  },
}
