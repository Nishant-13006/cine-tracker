import { useEffect, useMemo, useState } from 'react'
import { MediaCard } from '../components/MediaCard'
import { useMediaStore } from '../context/MediaStoreContext'
import { getPopularMovies, searchMovies } from '../lib/tmdb'
import type { FeedItem } from '../types'

function mapItem(item: Awaited<ReturnType<typeof getPopularMovies>>[number]): FeedItem {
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

export function MoviesPage() {
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<FeedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const { isInWishlist, isInWatched, toggleWishlist, toggleWatched } = useMediaStore()

  useEffect(() => {
    let mounted = true
    async function loadPopular() {
      setLoading(true)
      setError('')
      try {
        const data = await getPopularMovies(1)
        if (!mounted) {
          return
        }
        setItems(data.map(mapItem))
      } catch {
        if (mounted) {
          setError('Failed to load movies.')
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    void loadPopular()

    return () => {
      mounted = false
    }
  }, [])

  const sortedItems = useMemo(() => [...items].sort((a, b) => b.rating - a.rating), [items])

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!query.trim()) {
      setLoading(true)
      setError('')
      try {
        const data = await getPopularMovies(1)
        setItems(data.map(mapItem))
      } catch {
        setError('Failed to load movies.')
      } finally {
        setLoading(false)
      }
      return
    }

    setSearching(true)
    setError('')

    try {
      const data = await searchMovies(query.trim())
      setItems(data.map(mapItem))
    } catch {
      setError('Search failed.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Movies</h1>
      <p className="text-zinc-400">Find movies and track them in wishlist or watched.</p>

      <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search movies"
          className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 outline-none transition focus:border-yellow-300"
        />
        <button
          type="submit"
          disabled={searching}
          className="rounded-full bg-yellow-400 px-4 py-2 font-semibold text-black transition hover:bg-yellow-300 disabled:opacity-70"
        >
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {loading && <p className="text-zinc-400">Loading movies...</p>}
      {error && <p className="rounded-lg border border-red-700 bg-red-950/60 p-2 text-sm text-red-200">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sortedItems.map((item) => (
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