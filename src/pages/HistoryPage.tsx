import { useMediaStore } from '../context/MediaStoreContext'

function toLabel(action: string): string {
  switch (action) {
    case 'added_wishlist':
      return 'Added to wishlist'
    case 'removed_wishlist':
      return 'Removed from wishlist'
    case 'added_watched':
      return 'Marked as watched'
    case 'removed_watched':
      return 'Removed from watched'
    case 'added_youtube':
      return 'Added YouTube video'
    case 'removed_youtube':
      return 'Removed YouTube video'
    case 'watched_episode':
      return 'Episode watched'
    case 'unwatched_episode':
      return 'Episode unmarked'
    default:
      return action
  }
}

export function HistoryPage() {
  const { history } = useMediaStore()

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-white">History</h1>
      <p className="text-zinc-400">Action timeline across wishlist, watched list, episodes, and YouTube.</p>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
        {history.length === 0 && <p className="text-zinc-400">No activity yet.</p>}

        <ul className="space-y-2">
          {history.map((entry) => (
            <li key={entry.id} className="border-b border-zinc-800 pb-2 text-sm text-zinc-200 last:border-0 last:pb-0">
              <span className="font-semibold text-yellow-300">{toLabel(entry.action)}</span>
              <span className="mx-2 text-zinc-500">•</span>
              <span>{entry.itemName}</span>
              <span className="mx-2 text-zinc-500">•</span>
              <span className="uppercase text-zinc-500">{entry.itemType}</span>
              <span className="mx-2 text-zinc-500">•</span>
              <span className="text-zinc-400">{new Date(entry.timestamp).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}