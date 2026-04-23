export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  LIBRARY: '/library',
  MOVIES_LEGACY: '/movies',
  ADD: '/add',
  WISHLIST: '/wishlist',
  WATCHED: '/watched',
  YOUTUBE: '/youtube',
  HISTORY: '/history',
  SERIES: '/series/:id',
  series: (id: string) => `/series/${id}`,
} as const
