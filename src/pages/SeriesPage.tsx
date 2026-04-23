import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { EpisodeList } from '../components/EpisodeList'
import { useMediaStore } from '../context/MediaStoreContext'
import { getSeriesDetails, getSeriesSeason } from '../lib/tmdb'
import type { TMDbSeason, TMDbSeriesDetail } from '../types'

export function SeriesPage() {
  const params = useParams<{ id: string }>()
  const seriesId = params.id ?? ''
  const [series, setSeries] = useState<TMDbSeriesDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedSeasons, setExpandedSeasons] = useState<Record<number, boolean>>({ 1: true })
  const [seasonData, setSeasonData] = useState<Record<number, TMDbSeason>>({})
  const [loadingSeason, setLoadingSeason] = useState<Record<number, boolean>>({})

  const { hasEpisodeWatched, markEpisodeWatched, seriesProgress } = useMediaStore()

  const progress = useMemo(
    () => seriesProgress.find((entry) => entry.seriesId === seriesId),
    [seriesId, seriesProgress],
  )

  useEffect(() => {
    let mounted = true

    async function loadSeries() {
      if (!seriesId) {
        setError('Invalid series id.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const detail = await getSeriesDetails(seriesId)
        if (!mounted) {
          return
        }

        setSeries(detail)
      } catch {
        if (mounted) {
          setError('Failed to load series detail.')
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    void loadSeries()

    return () => {
      mounted = false
    }
  }, [seriesId])

  const loadSeason = async (seasonNumber: number) => {
    if (!seriesId || seasonData[seasonNumber] || loadingSeason[seasonNumber]) {
      return
    }

    setLoadingSeason((prev) => ({ ...prev, [seasonNumber]: true }))
    try {
      const data = await getSeriesSeason(seriesId, seasonNumber)
      setSeasonData((prev) => ({ ...prev, [seasonNumber]: data }))
    } catch {
      setError('Failed to load season data.')
    } finally {
      setLoadingSeason((prev) => ({ ...prev, [seasonNumber]: false }))
    }
  }

  useEffect(() => {
    if (!series || !expandedSeasons[1] || seasonData[1] || loadingSeason[1]) {
      return
    }

    void loadSeason(1)
  }, [expandedSeasons, loadingSeason, seasonData, series])

  if (loading) {
    return <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-zinc-300">Loading series...</div>
  }

  if (error || !series) {
    return <div className="rounded-2xl border border-red-700 bg-red-950/60 p-4 text-red-200">{error || 'Series not found.'}</div>
  }

  return (
    <section className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900">
        <img src={series.backdropUrl} alt={series.name} className="h-64 w-full object-cover md:h-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h1 className="text-3xl font-bold text-white">{series.name}</h1>
          <p className="mt-1 text-sm text-zinc-300">IMDb {series.voteAverage.toFixed(1)} • {series.numberOfSeasons} seasons • {series.numberOfEpisodes} episodes</p>
          <p className="mt-2 max-w-3xl text-sm text-zinc-200">{series.overview}</p>
          <p className="mt-3 text-sm text-yellow-300">
            Progress: {progress?.watchedEpisodeKeys.length ?? 0}/{series.numberOfEpisodes}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {Array.from({ length: series.numberOfSeasons }, (_, index) => index + 1).map((seasonNumber) => {
          const open = Boolean(expandedSeasons[seasonNumber])
          const season = seasonData[seasonNumber]

          return (
            <div key={seasonNumber} className="rounded-2xl border border-zinc-800 bg-zinc-900/70">
              <button
                type="button"
                onClick={() => {
                  setExpandedSeasons((prev) => ({ ...prev, [seasonNumber]: !open }))
                  if (!open) {
                    void loadSeason(seasonNumber)
                  }
                }}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span className="text-base font-semibold text-white">Season {seasonNumber}</span>
                <span className="text-xs uppercase tracking-wide text-zinc-400">{open ? 'Collapse' : 'Expand'}</span>
              </button>

              {open && (
                <div className="border-t border-zinc-800 p-3">
                  {!season && loadingSeason[seasonNumber] && <p className="text-sm text-zinc-400">Loading episodes...</p>}

                  {season && (
                    <EpisodeList
                      seriesId={seriesId}
                      season={season}
                      watchedCount={
                        season.episodes.filter((ep) => hasEpisodeWatched(seriesId, ep.seasonNumber, ep.episodeNumber)).length
                      }
                      totalCount={season.episodes.length}
                      isWatched={hasEpisodeWatched}
                      onToggleEpisode={({ seasonNumber: nextSeason, episodeNumber, name, stillUrl }) => {
                        void markEpisodeWatched({
                          series: {
                            seriesId,
                            title: series.name,
                            posterUrl: series.posterUrl,
                            backdropUrl: series.backdropUrl,
                            rating: series.voteAverage,
                            totalSeasons: series.numberOfSeasons,
                            totalEpisodes: series.numberOfEpisodes,
                          },
                          episode: {
                            seasonNumber: nextSeason,
                            episodeNumber,
                            name,
                            stillUrl,
                          },
                        })
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}