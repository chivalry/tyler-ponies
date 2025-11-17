export interface Pony {
  id: number;
  name: string;
  image_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface PonyCreate {
  name: string;
  image_url?: string;
}

export interface PonyUpdate {
  name?: string;
  image_url?: string;
}

export interface Activity {
  id: number;
  name: string;
  description: string | null;
  is_hobby: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ActivityCreate {
  name: string;
  description?: string;
  is_hobby?: boolean;
}

export interface ActivityUpdate {
  name?: string;
  description?: string;
  is_hobby?: boolean;
}

export interface PonyActivity {
  id: number;
  pony_id: number;
  activity_id: number;
  created_at: Date;
}

export interface Friendship {
  id: number;
  pony_id: number;
  friend_id: number;
  created_at: Date;
}

export interface SharedActivity {
  id: number;
  pony_id_1: number;
  pony_id_2: number;
  activity_description: string;
  created_at: Date;
}

export interface SharedActivityCreate {
  pony_id_1: number;
  pony_id_2: number;
  activity_description: string;
}

export interface SharedActivityUpdate {
  activity_description?: string;
}

// Extended types with related data
export interface PonyWithRelations extends Pony {
  activities?: Activity[];
  friends?: Pony[];
  shared_activities?: Array<{
    id: number;
    partner: Pony;
    activity_description: string;
  }>;
}
