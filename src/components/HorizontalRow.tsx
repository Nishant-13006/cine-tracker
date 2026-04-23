import type { FeedItem } from '../types'
import { MediaCard } from './MediaCard'

interface HorizontalRowProps {
  title: string
  items: FeedItem[]
  isWishlisted: (id: string) => boolean
  isWatched: (id: string) => boolean
  onToggleWishlist: (item: FeedItem) => void
  onToggleWatched: (item: FeedItem) => void
}

export function HorizontalRow({
  title,
  items,
  isWishlisted,
  isWatched,
  onToggleWishlist,
  onToggleWatched,
}: HorizontalRowProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <span className="text-xs uppercase tracking-wider text-zinc-400">Swipe</span>
      </div>

      <div className="hide-scrollbar flex gap-4 overflow-x-auto pb-2">
        {items.map((item) => (
          <div key={item.id} className="w-[220px] min-w-[220px]">
            <MediaCard
              item={item}
              isWishlisted={isWishlisted(item.id)}
              isWatched={isWatched(item.id)}
              onToggleWishlist={onToggleWishlist}
              onToggleWatched={onToggleWatched}
            />
          </div>
        ))}
      </div>
    </section>
  )
}