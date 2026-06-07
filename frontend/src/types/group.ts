export interface Group {
  id: string
  name: string
  invite_code: string
  owner_id: string
  created_at: string
}

export interface GroupMember {
  group_id: string
  user_id: string
  role: 'owner' | 'member'
  status: 'pending' | 'approved' | 'rejected'
  requested_at: string
  joined_at: string | null
  user?: {
    id: string
    display_name: string
    email: string
  }
}

export interface GroupWithMembers extends Group {
  members: GroupMember[]
}

export interface CreateGroupRequest {
  name: string
}

export interface JoinGroupRequest {
  invite_code: string
}

export interface GroupRequest {
  group_id: string
  user_id: string
  user_email: string
  user_display_name: string
  requested_at: string
}
