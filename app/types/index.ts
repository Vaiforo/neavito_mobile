export type ListingStatus = 'draft' | 'active' | 'sold' | 'archived';
export type ListingSort = 'newest' | 'oldest' | 'price_asc' | 'price_desc';
export type ScreenName =
  | 'auth'
  | 'feed'
  | 'chats'
  | 'favorites'
  | 'profile'
  | 'listing-detail'
  | 'seller-profile'
  | 'chat-room'
  | 'profile-edit'
  | 'listing-form';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  created_at: string;
}

export interface AuthUserResponse {
  id: number;
  email: string;
  is_profile_complete: boolean;
}

export interface TokenPairResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: AuthUserResponse;
}

export interface Profile {
  username: string | null;
  city: string | null;
  address: string | null;
  avatar_url: string | null;
  about: string | null;
  is_profile_complete: boolean;
}

export interface MeResponse {
  id: number;
  email: string;
  profile: Profile;
  items_count_active: number;
  items_count_sold: number;
}

export interface PublicUserResponse {
  id: number;
  username: string | null;
  avatar_url: string | null;
  city: string | null;
  address: string | null;
  about: string | null;
  items_count_active: number;
  items_count_sold: number;
}

export interface ListingCard {
  id: number;
  title: string;
  price: number;
  city: string;
  address: string;
  published_at: string | null;
  cover_photo_url: string | null;
  is_favorite: boolean;
  status: ListingStatus;
}

export interface ListingPhoto {
  id: number;
  url: string;
  sort_order: number;
}

export interface ListingSeller {
  id: number;
  username: string | null;
  avatar_url: string | null;
}

export interface ListingCategory {
  id: number;
  name: string;
  slug: string;
}

export interface ListingDetail {
  id: number;
  title: string;
  description: string;
  price: number;
  city: string;
  address: string;
  published_at: string | null;
  status: ListingStatus;
  is_favorite: boolean;
  is_owner: boolean;
  can_write_message: boolean;
  category: ListingCategory;
  seller: ListingSeller;
  photos: ListingPhoto[];
  created_at: string;
  updated_at: string;
}

export interface UploadedFile {
  id: string;
  purpose: 'listing' | 'avatar';
  url: string;
  original_name: string;
  content_type: string;
  size: number;
  created_at: string;
}

export interface ChatUser {
  id: number;
  username: string | null;
  avatar_url: string | null;
}

export interface Message {
  id: number;
  chat_id: number;
  sender_id: number;
  text: string;
  created_at: string;
  is_read: boolean;
  read_at: string | null;
}

export interface ChatListItem {
  id: number;
  listing: ListingCard;
  other_user: ChatUser;
  last_message: Message | null;
  unread_count: number;
  updated_at: string;
}

export interface ChatDetail {
  id: number;
  listing: ListingCard;
  buyer: ChatUser;
  seller: ChatUser;
  unread_count: number;
  created_at: string;
  updated_at: string;
}

export interface ChatCreateResponse {
  chat_id: number;
  created: boolean;
}

export interface ScreenEntry {
  name: ScreenName;
  showTabs?: boolean;
  props?: Record<string, any>;
}

export interface ListingPayload {
  title: string;
  description: string;
  price: number;
  city: string;
  address: string;
  category_id: number;
  status: ListingStatus;
  upload_ids?: string[];
  remove_photo_ids?: number[];
  photo_order?: number[];
}
