import { useMemo, useState } from 'react'
import { MediaCard } from '../components/MediaCard'
import { useMediaStore } from '../context/MediaStoreContext'
import type { FeedItem, MediaType } from '../types'

type Filter = 'all' | MediaType

export function WatchedPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const { watched, isInWishlist, isInWatched, toggleWishlist, toggleWatched } = useMediaStore()

  const items = useMemo<FeedItem[]>(
    () =>
      watched
        .filter((item) => filter === 'all' || item.type === filter)
        .map((item) => ({
          id: item.id,
          mediaId: item.mediaId,
          title: item.title,
          posterUrl: item.posterUrl,
          backdropUrl: item.backdropUrl,
          releaseDate: item.releaseDate,
          rating: item.rating,
          overview: item.overview,
          type: item.type,
        })),
    [filter, watched],
  )

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Watched</h1>
      <p className="text-zinc-400">Filter your watched list by media type.</p>

      <div className="flex flex-wrap gap-2">
        {(['all', 'movie', 'series', 'youtube'] as const).map((nextFilter) => (
          <button
            key={nextFilter}
            type="button"
            onClick={() => setFilter(nextFilter)}
            className={[
              'rounded-full px-3 py-1 text-xs font-semibold uppercase transition',
              filter === nextFilter
                ? 'bg-yellow-400 text-black'
                : 'border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white',
            ].join(' ')}
          >
            {nextFilter}
          </button>
        ))}
      </div>

      {items.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-zinc-300">No watched items.</div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <MediaCard
            key={item.id}
            item={item}
            isWishlisted={isInWishlist(item.id)}
            isWatched={isInWatched(item.id)}
            onToggleWishlist={(nextItem) => {
              void toggleWishlist(nextItem)
            }}
            onToggleWatched={(nextItem) => {
              void toggleWatched(nextItem)
            }}
          />
        ))}
      </div>
    </section>
  )
}