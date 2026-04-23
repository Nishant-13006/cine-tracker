import type { TMDbSeason } from '../types'

interface EpisodeListProps {
  seriesId: string
  season: TMDbSeason
  watchedCount: number
  totalCount: number
  isWatched: (seriesId: string, seasonNumber: number, episodeNumber: number) => boolean
  onToggleEpisode: (args: {
    seriesId: string
    seasonNumber: number
    episodeNumber: number
    name: string
    stillUrl?: string
  }) => void
}

export function EpisodeList({
  seriesId,
  season,
  watchedCount,
  totalCount,
  isWatched,
  onToggleEpisode,
}: EpisodeListProps) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">{season.name}</h3>
        <span className="rounded-full border border-emerald-600 bg-emerald-900/40 px-3 py-1 text-xs font-semibold text-emerald-300">
          {watchedCount}/{totalCount} watched
        </span>
      </div>

      <div className="space-y-2">
        {season.episodes.map((episode) => {
          const watched = isWatched(seriesId, episode.seasonNumber, episode.episodeNumber)
          return (
            <article
              key={episode.id}
              className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 md:flex-row md:items-center"
            >
              {episode.stillUrl ? (
                <img
                  src={episode.stillUrl}
                  alt={episode.name}
                  className="h-24 w-full rounded-lg object-cover md:w-44"
                />
              ) : (
                <div className="flex h-24 w-full items-center justify-center rounded-lg bg-zinc-900 text-xs text-zinc-500 md:w-44">
                  No still
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-semibold text-white">
                  S{episode.seasonNumber}E{episode.episodeNumber}: {episode.name}
                </p>
                <p className="line-clamp-2 text-sm text-zinc-400">{episode.overview}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onToggleEpisode({
                    seriesId,
                    seasonNumber: episode.seasonNumber,
                    episodeNumber: episode.episodeNumber,
                    name: episode.name,
                    stillUrl: episode.stillUrl,
                  })
                }
                className={[
                  'rounded-full px-3 py-1 text-xs font-semibold transition',
                  watched ? 'bg-emerald-700 text-white hover:bg-emerald-600' : 'bg-zinc-700 text-zinc-100 hover:bg-zinc-600',
                ].join(' ')}
              >
                {watched ? 'Watched' : 'Mark watched'}
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}