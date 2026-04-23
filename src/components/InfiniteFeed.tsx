import { useEffect, useMemo, useRef, useState } from 'react'
import type { FeedItem } from '../types'
import { getTopRated } from '../lib/tmdb'
import { MediaCard } from './MediaCard'

interface InfiniteFeedProps {
  youtubeItems?: FeedItem[]
  isWishlisted: (id: string) => boolean
  isWatched: (id: string) => boolean
  onToggleWishlist: (item: FeedItem) => void
  onToggleWatched: (item: FeedItem) => void
}

function toFeedItemFromApi(item: Awaited<ReturnType<typeof getTopRated>>[number]): FeedItem {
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

export function InfiniteFeed({
  youtubeItems = [],
  isWishlisted,
  isWatched,
  onToggleWishlist,
  onToggleWatched,
}: InfiniteFeedProps) {
  const [items, setItems] = useState<FeedItem[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(true)
  const loaderRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let mounted = true

    async function load() {
      if (!hasMore) {
        return
      }

      setLoading(true)
      setError('')

      try {
        const topRated = await getTopRated(page)
        if (!mounted) {
          return
        }

        const mapped = topRated.map(toFeedItemFromApi)
        if (!mapped.length) {
          setHasMore(false)
          return
        }

        setItems((prev) =>
          [...prev, ...mapped]
            .sort((a, b) => b.rating - a.rating)
            .filter((item, index, arr) => arr.findIndex((x) => x.id === item.id) === index),
        )
      } catch {
        if (mounted) {
          setError('Failed to load more feed items.')
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      mounted = false
    }
  }, [hasMore, page])

  useEffect(() => {
    const node = loaderRef.current
    if (!node) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first?.isIntersecting && !loading && hasMore) {
          setPage((prev) => prev + 1)
        }
      },
      { rootMargin: '280px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, loading])

  const merged = useMemo(
    () => [...items, ...youtubeItems].sort((a, b) => b.rating - a.rating),
    [items, youtubeItems],
  )

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-white">🎯 Main Feed</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {merged.map((item) => (
          <MediaCard
            key={item.id}
            item={item}
            isWishlisted={isWishlisted(item.id)}
            isWatched={isWatched(item.id)}
            onToggleWishlist={onToggleWishlist}
            onToggleWatched={onToggleWatched}
          />
        ))}
      </div>

      {error && <p className="rounded-xl border border-red-700 bg-red-950/60 p-3 text-sm text-red-200">{error}</p>}

      <div ref={loaderRef} className="h-10" />

      {loading && <p className="text-sm text-zinc-400">Loading next batch...</p>}
      {!hasMore && <p className="text-sm text-zinc-500">No more items.</p>}
    </section>
  )
}