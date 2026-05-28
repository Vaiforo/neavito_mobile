import type {
  Category,
  ChatCreateResponse,
  ChatDetail,
  ChatListItem,
  ListingDetail,
  ListingPayload,
  ListingStatus,
  MeResponse,
  Message,
  PaginatedResponse,
  PublicUserResponse,
  TokenPairResponse,
  UploadedFile,
  ListingCard,
} from '~/types';
import { request } from './http';
import { uploadMultipart } from './uploader';

export const api = {
  register(email: string, password: string, passwordConfirm: string) {
    return request<TokenPairResponse>({
      method: 'POST',
      path: '/auth/register',
      skipAuth: true,
      body: {
        email,
        password,
        password_confirm: passwordConfirm,
      },
    });
  },

  login(email: string, password: string) {
    return request<TokenPairResponse>({
      method: 'POST',
      path: '/auth/login',
      skipAuth: true,
      body: { email, password },
    });
  },

  logout(refreshToken: string) {
    return request<{ message: string }>({
      method: 'POST',
      path: '/auth/logout',
      body: { refresh_token: refreshToken },
    });
  },

  me() {
    return request<MeResponse>({ path: '/me' });
  },

  updateProfile(payload: {
    username?: string | null;
    city?: string | null;
    address?: string | null;
    about?: string | null;
    email?: string | null;
    avatar_upload_id?: string | null;
  }) {
    return request<MeResponse>({
      method: 'PATCH',
      path: '/me/profile',
      body: payload,
    });
  },

  changePassword(currentPassword: string, password: string, passwordConfirm: string) {
    return request<{ message: string }>({
      method: 'PATCH',
      path: '/me/password',
      body: {
        current_password: currentPassword,
        password,
        password_confirm: passwordConfirm,
      },
    });
  },

  categories() {
    return request<Category[]>({ path: '/categories' });
  },

  listings(params: Record<string, any>) {
    return request<PaginatedResponse<ListingCard>>({ path: '/listings', query: params });
  },

  listing(id: number) {
    return request<ListingDetail>({ path: `/listings/${id}` });
  },

  createListing(payload: ListingPayload) {
    return request<ListingDetail>({ method: 'POST', path: '/listings', body: payload });
  },

  updateListing(id: number, payload: Partial<ListingPayload>) {
    return request<ListingDetail>({ method: 'PATCH', path: `/listings/${id}`, body: payload });
  },

  deleteListing(id: number) {
    return request<{ message: string }>({ method: 'DELETE', path: `/listings/${id}` });
  },

  updateListingStatus(id: number, status: ListingStatus) {
    return request<ListingDetail>({
      method: 'PATCH',
      path: `/listings/${id}/status`,
      body: { status },
    });
  },

  createChatByListing(id: number) {
    return request<ChatCreateResponse>({ method: 'POST', path: `/listings/${id}/chat` });
  },

  favorites(params: Record<string, any> = {}) {
    return request<PaginatedResponse<ListingCard>>({ path: '/favorites', query: params });
  },

  addFavorite(listingId: number) {
    return request<{ message: string }>({ method: 'POST', path: `/favorites/${listingId}` });
  },

  removeFavorite(listingId: number) {
    return request<{ message: string }>({ method: 'DELETE', path: `/favorites/${listingId}` });
  },

  myListings(params: Record<string, any>) {
    return request<PaginatedResponse<ListingCard>>({ path: '/me/listings', query: params });
  },

  publicUser(userId: number) {
    return request<PublicUserResponse>({ path: `/users/${userId}` });
  },

  publicUserListings(userId: number, params: Record<string, any>) {
    return request<PaginatedResponse<ListingCard>>({ path: `/users/${userId}/listings`, query: params });
  },

  chats(params: Record<string, any>) {
    return request<PaginatedResponse<ChatListItem>>({ path: '/chats', query: params });
  },

  chat(id: number) {
    return request<ChatDetail>({ path: `/chats/${id}` });
  },

  messages(chatId: number, params: Record<string, any> = {}) {
    return request<PaginatedResponse<Message>>({ path: `/chats/${chatId}/messages`, query: params });
  },

  sendMessage(chatId: number, text: string) {
    return request<Message>({
      method: 'POST',
      path: `/chats/${chatId}/messages`,
      body: { text },
    });
  },

  readChat(chatId: number) {
    return request<{ updated_count: number }>({ method: 'POST', path: `/chats/${chatId}/read` });
  },

  async uploadListingImages(filePaths: string[]) {
    return uploadMultipart({
      path: '/uploads?purpose=listing',
      fieldName: 'files',
      files: filePaths,
    }) as Promise<UploadedFile[]>;
  },

  async uploadAvatarImage(filePath: string) {
    const result = (await uploadMultipart({
      path: '/uploads?purpose=avatar',
      fieldName: 'files',
      files: [filePath],
    })) as UploadedFile[];
    return result[0] || null;
  },
};
