import type { TMDbEpisode, TMDbMedia, TMDbSeason, TMDbSeriesDetail } from '../types'

interface TMDbListResponse<T> {
  page: number
  total_pages: number
  results: T[]
}

interface TMDbMultiMedia {
  id: number
  media_type?: 'movie' | 'tv' | 'person'
  title?: string
  name?: string
  poster_path: string | null
  backdrop_path: string | null
  release_date?: string
  first_air_date?: string
  vote_average: number
  overview: string
}

interface TMDbSeriesDetailRaw {
  id: number
  name: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  first_air_date: string
  vote_average: number
  number_of_seasons: number
  number_of_episodes: number
}

interface TMDbEpisodeRaw {
  id: number
  episode_number: number
  season_number: number
  name: string
  overview: string
  still_path: string | null
  air_date: string
  runtime: number | null
}

interface TMDbSeasonRaw {
  id: number
  season_number: number
  name: string
  overview: string
  air_date: string
  poster_path: string | null
  episodes: TMDbEpisodeRaw[]
}

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/w500'
const TMDB_BACKDROP_URL = 'https://image.tmdb.org/t/p/w1280'
const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=700&q=80'
const FALLBACK_BACKDROP =
  'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1400&q=80'

function getApiKey(): string {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY
  if (!apiKey) {
    throw new Error('Missing environment variable: VITE_TMDB_API_KEY')
  }
  return apiKey
}

async function tmdbGet<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${path}`)
  const searchParams = new URLSearchParams({
    api_key: getApiKey(),
    language: 'en-US',
    ...params,
  })

  url.search = searchParams.toString()

  const response = await fetch(url)
  if (!response.ok) {
    const responseText = await response.text()
    throw new Error(responseText || 'TMDb request failed')
  }

  return (await response.json()) as T
}

function mapToMedia(entry: TMDbMultiMedia, mediaType: 'movie' | 'series'): TMDbMedia {
  const title = entry.title ?? entry.name ?? 'Untitled'
  const releaseDate = entry.release_date ?? entry.first_air_date ?? ''

  return {
    id: entry.id,
    title,
    posterUrl: entry.poster_path ? `${TMDB_IMAGE_URL}${entry.poster_path}` : FALLBACK_POSTER,
    backdropUrl: entry.backdrop_path ? `${TMDB_BACKDROP_URL}${entry.backdrop_path}` : FALLBACK_BACKDROP,
    releaseDate,
    rating: Number(entry.vote_average || 0),
    overview: entry.overview || 'Overview is not available yet.',
    type: mediaType,
  }
}

export async function getTrending(page = 1): Promise<TMDbMedia[]> {
  const data = await tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/trending/all/week', {
    page: String(page),
  })

  return data.results
    .filter((entry) => entry.media_type === 'movie' || entry.media_type === 'tv')
    .map((entry) => mapToMedia(entry, entry.media_type === 'tv' ? 'series' : 'movie'))
}

export async function getUpcoming(page = 1): Promise<TMDbMedia[]> {
  const data = await tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/movie/upcoming', {
    page: String(page),
  })

  return data.results.map((movie) => mapToMedia(movie, 'movie'))
}

export async function getTopRated(page = 1): Promise<TMDbMedia[]> {
  const [topMovieData, topSeriesData] = await Promise.all([
    tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/movie/top_rated', { page: String(page) }),
    tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/tv/top_rated', { page: String(page) }),
  ])

  const combined = [
    ...topMovieData.results.map((movie) => mapToMedia(movie, 'movie')),
    ...topSeriesData.results.map((series) => mapToMedia(series, 'series')),
  ]

  return combined.sort((a, b) => b.rating - a.rating)
}

export async function searchMovies(query: string): Promise<TMDbMedia[]> {
  const normalizedQuery = query.trim()
  if (!normalizedQuery) {
    return []
  }

  const data = await tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/search/movie', {
    query: normalizedQuery,
    include_adult: 'false',
  })

  return data.results.map((movie) => mapToMedia(movie, 'movie'))
}

export async function searchSeries(query: string): Promise<TMDbMedia[]> {
  const normalizedQuery = query.trim()
  if (!normalizedQuery) {
    return []
  }

  const data = await tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/search/tv', {
    query: normalizedQuery,
    include_adult: 'false',
  })

  return data.results.map((series) => mapToMedia(series, 'series'))
}

export async function getSeriesDetails(seriesId: string): Promise<TMDbSeriesDetail> {
  const data = await tmdbGet<TMDbSeriesDetailRaw>(`/tv/${seriesId}`)

  return {
    id: data.id,
    name: data.name,
    overview: data.overview || 'Overview is not available yet.',
    posterUrl: data.poster_path ? `${TMDB_IMAGE_URL}${data.poster_path}` : FALLBACK_POSTER,
    backdropUrl: data.backdrop_path ? `${TMDB_BACKDROP_URL}${data.backdrop_path}` : FALLBACK_BACKDROP,
    firstAirDate: data.first_air_date,
    voteAverage: Number(data.vote_average || 0),
    numberOfSeasons: data.number_of_seasons,
    numberOfEpisodes: data.number_of_episodes,
  }
}

function mapEpisode(episode: TMDbEpisodeRaw): TMDbEpisode {
  return {
    id: episode.id,
    episodeNumber: episode.episode_number,
    seasonNumber: episode.season_number,
    name: episode.name,
    overview: episode.overview || 'No episode description yet.',
    stillUrl: episode.still_path ? `${TMDB_IMAGE_URL}${episode.still_path}` : '',
    airDate: episode.air_date,
    runtime: episode.runtime,
  }
}

export async function getSeriesSeason(seriesId: string, seasonNumber: number): Promise<TMDbSeason> {
  const data = await tmdbGet<TMDbSeasonRaw>(`/tv/${seriesId}/season/${seasonNumber}`)

  return {
    id: data.id,
    seasonNumber: data.season_number,
    name: data.name,
    overview: data.overview || 'No season summary available.',
    airDate: data.air_date,
    posterUrl: data.poster_path ? `${TMDB_IMAGE_URL}${data.poster_path}` : FALLBACK_POSTER,
    episodes: data.episodes.map(mapEpisode),
  }
}

export async function getPopularMovies(page = 1): Promise<TMDbMedia[]> {
  const data = await tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/movie/popular', {
    page: String(page),
  })

  return data.results.map((movie) => mapToMedia(movie, 'movie'))
}

export async function getPopularSeries(page = 1): Promise<TMDbMedia[]> {
  const data = await tmdbGet<TMDbListResponse<TMDbMultiMedia>>('/tv/popular', {
    page: String(page),
  })

  return data.results.map((series) => mapToMedia(series, 'series'))
}

export async function getMediaById(type: 'movie' | 'series', id: number): Promise<TMDbMedia> {
  if (type === 'movie') {
    const movie = await tmdbGet<TMDbMultiMedia>(`/movie/${id}`)
    return mapToMedia(movie, 'movie')
  }

  const series = await tmdbGet<TMDbMultiMedia>(`/tv/${id}`)
  return mapToMedia(series, 'series')
}
