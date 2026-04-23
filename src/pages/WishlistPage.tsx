import { useMemo } from 'react'
import { MediaCard } from '../components/MediaCard'
import { useMediaStore } from '../context/MediaStoreContext'
import type { FeedItem } from '../types'

export function WishlistPage() {
  const { wishlist, isInWishlist, isInWatched, toggleWishlist, toggleWatched, loading } = useMediaStore()

  const items = useMemo<FeedItem[]>(
    () =>
      wishlist.map((entry) => ({
        id: entry.id,
        mediaId: entry.mediaId,
        title: entry.title,
        posterUrl: entry.posterUrl,
        backdropUrl: entry.backdropUrl,
        releaseDate: entry.releaseDate,
        rating: entry.rating,
        overview: entry.overview,
        type: entry.type,
      })),
    [wishlist],
  )

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Wishlist</h1>
      <p className="text-zinc-400">Your saved movies, series, and YouTube entries are synced per account.</p>

      {loading && <p className="text-zinc-400">Loading wishlist...</p>}

      {!loading && items.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-zinc-300">Wishlist is empty.</div>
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
