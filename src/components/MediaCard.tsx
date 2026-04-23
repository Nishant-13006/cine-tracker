import { Link } from 'react-router-dom'
import type { FeedItem } from '../types'
import { ROUTES } from '../routes'

interface MediaCardProps {
  item: FeedItem
  isWishlisted: boolean
  isWatched: boolean
  onToggleWishlist?: (item: FeedItem) => void
  onToggleWatched?: (item: FeedItem) => void
}

export function MediaCard({
  item,
  isWishlisted,
  isWatched,
  onToggleWishlist,
  onToggleWatched,
}: MediaCardProps) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/80 transition-transform duration-300 hover:-translate-y-1 hover:border-yellow-300/60">
      <div className="relative">
        <img
          src={item.posterUrl}
          alt={`${item.title} poster`}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-yellow-300/70 bg-black/70 px-2 py-0.5 text-xs font-semibold uppercase text-yellow-300">
          {item.type}
        </span>
      </div>

      <div className="space-y-2 p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-white">{item.title}</h3>
        <p className="line-clamp-2 text-sm text-zinc-300">{item.overview}</p>
        <div className="flex items-center justify-between text-sm text-zinc-400">
          <span>{item.releaseDate ? `Release: ${item.releaseDate}` : 'Release: N/A'}</span>
          <span className="font-semibold text-yellow-300">IMDb {item.rating.toFixed(1)}</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(item)}
              className={[
                'rounded-full px-3 py-1 text-xs font-semibold transition',
                isWishlisted
                  ? 'bg-zinc-700 text-zinc-100 hover:bg-zinc-600'
                  : 'bg-yellow-400 text-black hover:bg-yellow-300',
              ].join(' ')}
            >
              {isWishlisted ? 'Remove Wishlist' : 'Add Wishlist'}
            </button>
          )}

          {onToggleWatched && (
            <button
              type="button"
              onClick={() => onToggleWatched(item)}
              className={[
                'rounded-full px-3 py-1 text-xs font-semibold transition',
                isWatched
                  ? 'bg-emerald-700 text-zinc-100 hover:bg-emerald-600'
                  : 'bg-zinc-100 text-black hover:bg-zinc-300',
              ].join(' ')}
            >
              {isWatched ? 'Unwatch' : 'Mark Watched'}
            </button>
          )}

          {item.type === 'series' && (
            <Link
              to={ROUTES.series(item.mediaId)}
              className="rounded-full border border-zinc-600 px-3 py-1 text-xs font-semibold text-zinc-100 transition hover:border-yellow-300 hover:text-yellow-300"
            >
              Open Series
            </Link>
          )}

          {item.type === 'youtube' && (
            <a
              href={`https://www.youtube.com/watch?v=${item.mediaId}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-zinc-600 px-3 py-1 text-xs font-semibold text-zinc-100 transition hover:border-yellow-300 hover:text-yellow-300"
            >
              Open Video
            </a>
          )}
        </div>
      </div>
    </article>
  )
}