export type MediaType = 'movie' | 'series' | 'youtube'

export interface MediaItem {
  id: string
  mediaId: string
  title: string
  posterUrl: string
  backdropUrl?: string
  releaseDate?: string
  rating: number
  overview: string
  type: MediaType
  createdAt: number
}

export interface FeedItem extends Omit<MediaItem, 'id' | 'createdAt'> {
  id: string
}

export interface YouTubeEntry {
  id: string
  title: string
  url: string
  videoId: string
  thumbnailUrl: string
  createdAt: number
}

export interface HistoryLog {
  id: string
  action:
    | 'added_wishlist'
    | 'removed_wishlist'
    | 'added_watched'
    | 'removed_watched'
    | 'added_youtube'
    | 'removed_youtube'
    | 'watched_episode'
    | 'unwatched_episode'
  itemName: string
  itemType: MediaType
  timestamp: number
}

export interface EpisodeProgress {
  seasonNumber: number
  episodeNumber: number
  name: string
  stillUrl?: string
}

export interface SeriesProgress {
  id: string
  seriesId: string
  title: string
  posterUrl: string
  backdropUrl: string
  rating: number
  totalSeasons: number
  totalEpisodes: number
  watchedEpisodeKeys: string[]
  lastEpisode?: EpisodeProgress
  updatedAt: number
}

export interface TMDbMedia {
  id: number
  title: string
  posterUrl: string
  backdropUrl: string
  releaseDate: string
  rating: number
  overview: string
  type: 'movie' | 'series'
}

export interface TMDbSeriesDetail {
  id: number
  name: string
  overview: string
  posterUrl: string
  backdropUrl: string
  firstAirDate: string
  voteAverage: number
  numberOfSeasons: number
  numberOfEpisodes: number
}

export interface TMDbEpisode {
  id: number
  episodeNumber: number
  seasonNumber: number
  name: string
  overview: string
  stillUrl: string
  airDate: string
  runtime: number | null
}

export interface TMDbSeason {
  id: number
  seasonNumber: number
  name: string
  overview: string
  airDate: string
  posterUrl: string
  episodes: TMDbEpisode[]
}
