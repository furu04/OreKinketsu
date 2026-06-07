import { apiClient } from './client'
import type {
  Group,
  CreateGroupRequest,
  JoinGroupRequest,
  GroupMember,
} from '@/types'

export const groupApi = {
  async createGroup(data: CreateGroupRequest): Promise<Group> {
    const res = await apiClient<{ group: Group }>('/groups', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return res.group
  },

  async getGroups(): Promise<Group[]> {
    const res = await apiClient<{ groups: Group[] }>('/groups')
    return res.groups
  },

  async getGroup(id: string): Promise<Group> {
    const res = await apiClient<{ group: Group }>(`/groups/${id}`)
    return res.group
  },

  async regenerateInviteCode(id: string): Promise<{ invite_code: string }> {
    const res = await apiClient<{ group: { invite_code: string } }>(`/groups/${id}/invite`, {
      method: 'POST',
    })
    return res.group
  },

  async joinGroup(data: JoinGroupRequest): Promise<void> {
    return apiClient<void>('/groups/join', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async getPendingRequests(groupId: string): Promise<GroupMember[]> {
    const res = await apiClient<{ requests: GroupMember[] }>(`/groups/${groupId}/requests`)
    return res.requests
  },

  async approveRequest(groupId: string, userId: string): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/requests/${userId}/approve`, {
      method: 'PUT',
    })
  },

  async rejectRequest(groupId: string, userId: string): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/requests/${userId}/reject`, {
      method: 'PUT',
    })
  },

  async getMembers(groupId: string): Promise<GroupMember[]> {
    const res = await apiClient<{ members: GroupMember[] }>(`/groups/${groupId}/members`)
    return res.members
  },

  async removeMember(groupId: string, userId: string): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/members/${userId}`, {
      method: 'DELETE',
    })
  },

  async updateGroup(groupId: string, data: { name: string }): Promise<Group> {
    const res = await apiClient<{ group: Group }>(`/groups/${groupId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return res.group
  },

  async deleteGroup(groupId: string): Promise<void> {
    return apiClient<void>(`/groups/${groupId}`, {
      method: 'DELETE',
    })
  },
}
