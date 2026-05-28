import { reactive } from 'vue';
import { api } from '~/services/api';
import type {
  Category,
  ListingCard,
  ListingDetail,
  ListingPayload,
  ListingStatus,
  PublicUserResponse,
} from '~/types';

const state = reactive({
  categories: [] as Category[],
  categoriesBusy: false,

  feedItems: [] as ListingCard[],
  feedMeta: null as any,
  feedBusy: false,
  feedFilters: {
    search: '',
    categoryId: null as number | null,
    sort: 'newest' as 'newest' | 'oldest' | 'price_asc' | 'price_desc',
  },

  favoriteItems: [] as ListingCard[],
  favoriteMeta: null as any,
  favoriteBusy: false,

  myItems: [] as ListingCard[],
  myMeta: null as any,
  myBusy: false,
  myStatus: 'active' as ListingStatus,

  listingDetail: null as ListingDetail | null,
  listingBusy: false,

  publicUser: null as PublicUserResponse | null,
  publicListings: [] as ListingCard[],
  publicBusy: false,
  publicStatus: 'active' as ListingStatus,
});

export const marketStore = {
  state,

  async loadCategories() {
    if (state.categories.length) return state.categories;
    state.categoriesBusy = true;
    try {
      state.categories = await api.categories();
      return state.categories;
    } finally {
      state.categoriesBusy = false;
    }
  },

  async loadFeed() {
    state.feedBusy = true;
    try {
      const response = await api.listings({
        search: state.feedFilters.search,
        category_id: state.feedFilters.categoryId,
        sort: state.feedFilters.sort,
        limit: 20,
      });
      state.feedItems = response.items;
      state.feedMeta = response.meta;
      return response.items;
    } finally {
      state.feedBusy = false;
    }
  },

  async loadFavorites() {
    state.favoriteBusy = true;
    try {
      const response = await api.favorites({ limit: 50 });
      state.favoriteItems = response.items;
      state.favoriteMeta = response.meta;
      return response.items;
    } finally {
      state.favoriteBusy = false;
    }
  },

  async loadMyListings() {
    state.myBusy = true;
    try {
      const response = await api.myListings({ status: state.myStatus, limit: 50 });
      state.myItems = response.items;
      state.myMeta = response.meta;
      return response.items;
    } finally {
      state.myBusy = false;
    }
  },

  async loadListingDetail(listingId: number) {
    state.listingBusy = true;
    try {
      state.listingDetail = await api.listing(listingId);
      return state.listingDetail;
    } finally {
      state.listingBusy = false;
    }
  },

  async toggleFavorite(item: ListingCard | ListingDetail) {
    if (item.is_favorite) {
      await api.removeFavorite(item.id);
      item.is_favorite = false;
    } else {
      await api.addFavorite(item.id);
      item.is_favorite = true;
    }

    state.feedItems = [...state.feedItems];
    state.favoriteItems = item.is_favorite
      ? state.favoriteItems
      : state.favoriteItems.filter((entry) => entry.id !== item.id);
    if (state.listingDetail?.id === item.id) {
      state.listingDetail.is_favorite = item.is_favorite;
    }
  },

  async loadPublicUser(userId: number) {
    state.publicBusy = true;
    try {
      state.publicUser = await api.publicUser(userId);
      const response = await api.publicUserListings(userId, { status: state.publicStatus, limit: 50 });
      state.publicListings = response.items;
      return { user: state.publicUser, listings: state.publicListings };
    } finally {
      state.publicBusy = false;
    }
  },

  async createListing(payload: ListingPayload) {
    return api.createListing(payload);
  },

  async updateListing(id: number, payload: Partial<ListingPayload>) {
    return api.updateListing(id, payload);
  },

  async deleteListing(id: number) {
    return api.deleteListing(id);
  },

  async updateListingStatus(id: number, status: ListingStatus) {
    state.listingDetail = await api.updateListingStatus(id, status);
    return state.listingDetail;
  },
};
