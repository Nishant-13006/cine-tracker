import { useEffect, useMemo, useState } from 'react'
import { HorizontalRow } from '../components/HorizontalRow'
import { InfiniteFeed } from '../components/InfiniteFeed'
import { useMediaStore } from '../context/MediaStoreContext'
import { getTrending, getUpcoming } from '../lib/tmdb'
import type { FeedItem } from '../types'

function mapFeedItem(item: Awaited<ReturnType<typeof getTrending>>[number]): FeedItem {
  return {
    id: `${item.type}_${item.id}`,
    mediaId: String(item.id),
    title: item.title,
    posterUrl: item.posterUrl,
    backdropUrl: item.backdropUrl,
    releaseDate: item.releaseDate,
    rating: item.rating,
    overview: item.overview,
    type: item.type,
  }
}

export function DashboardPage() {
  const [trending, setTrending] = useState<FeedItem[]>([])
  const [upcoming, setUpcoming] = useState<FeedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const {
    youtube,
    continueWatching,
    isInWatched,
    isInWishlist,
    toggleWatched,
    toggleWishlist,
  } = useMediaStore()

  const continueWatchingItems = useMemo<FeedItem[]>(
    () =>
      continueWatching.map((entry) => ({
        id: `series_${entry.seriesId}`,
        mediaId: entry.seriesId,
        title: entry.title,
        posterUrl: entry.posterUrl,
        backdropUrl: entry.backdropUrl,
        rating: entry.rating,
        overview: `Progress ${entry.watchedEpisodeKeys.length}/${entry.totalEpisodes} episodes watched`,
        type: 'series',
      })),
    [continueWatching],
  )

  const youtubeFeed = useMemo<FeedItem[]>(
    () =>
      youtube.map((item) => ({
        id: `youtube_${item.videoId}`,
        mediaId: item.videoId,
        title: item.title,
        posterUrl: item.thumbnailUrl,
        rating: 0,
        overview: item.url,
        type: 'youtube',
      })),
    [youtube],
  )

  useEffect(() => {
    let mounted = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const [trendingMovies, upcomingMovies] = await Promise.all([
          getTrending(1),
          getUpcoming(1),
        ])

        if (!mounted) {
          return
        }

        setTrending(trendingMovies.slice(0, 14).map(mapFeedItem))
        setUpcoming(upcomingMovies.slice(0, 14).map(mapFeedItem))
      } catch {
        if (mounted) {
          setError('Unable to load dashboard media. Check your TMDB API key and try again.')
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    void loadDashboard()

    return () => {
      mounted = false
    }
  }, [])

  if (loading) {
    return <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-zinc-300">Loading dashboard...</div>
  }

  if (error) {
    return <div className="rounded-2xl border border-red-700 bg-red-950/60 p-4 text-red-200">{error}</div>
  }

  return (
    <div className="space-y-8">
      <HorizontalRow
        title="🔥 Upcoming"
        items={upcoming}
        isWishlisted={isInWishlist}
        isWatched={isInWatched}
        onToggleWishlist={(item) => {
          void toggleWishlist(item)
        }}
        onToggleWatched={(item) => {
          void toggleWatched(item)
        }}
      />

      <HorizontalRow
        title="📈 Trending"
        items={trending}
        isWishlisted={isInWishlist}
        isWatched={isInWatched}
        onToggleWishlist={(item) => {
          void toggleWishlist(item)
        }}
        onToggleWatched={(item) => {
          void toggleWatched(item)
        }}
      />

      {continueWatchingItems.length > 0 && (
        <HorizontalRow
          title="Continue Watching"
          items={continueWatchingItems}
          isWishlisted={isInWishlist}
          isWatched={isInWatched}
          onToggleWishlist={(item) => {
            void toggleWishlist(item)
          }}
          onToggleWatched={(item) => {
            void toggleWatched(item)
          }}
        />
      )}

      <InfiniteFeed
        youtubeItems={youtubeFeed}
        isWishlisted={isInWishlist}
        isWatched={isInWatched}
        onToggleWishlist={(item) => {
          void toggleWishlist(item)
        }}
        onToggleWatched={(item) => {
          void toggleWatched(item)
        }}
      />
    </div>
  )
}
