import type { ReactNode } from 'react'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore'
import { useAuth } from './AuthContext'
import { db } from '../lib/firebase'
import type {
  EpisodeProgress,
  FeedItem,
  HistoryLog,
  MediaItem,
  MediaType,
  SeriesProgress,
  YouTubeEntry,
} from '../types'

interface MediaStoreContextValue {
  loading: boolean
  wishlist: MediaItem[]
  watched: MediaItem[]
  history: HistoryLog[]
  youtube: YouTubeEntry[]
  seriesProgress: SeriesProgress[]
  continueWatching: SeriesProgress[]
  isInWishlist: (id: string) => boolean
  isInWatched: (id: string) => boolean
  toggleWishlist: (item: FeedItem) => Promise<void>
  toggleWatched: (item: FeedItem) => Promise<void>
  addYouTube: (entry: Omit<YouTubeEntry, 'id' | 'createdAt'>) => Promise<void>
  removeYouTube: (id: string, title: string) => Promise<void>
  markEpisodeWatched: (payload: {
    series: {
      seriesId: string
      title: string
      posterUrl: string
      backdropUrl: string
      rating: number
      totalSeasons: number
      totalEpisodes: number
    }
    episode: EpisodeProgress
  }) => Promise<void>
  hasEpisodeWatched: (seriesId: string, seasonNumber: number, episodeNumber: number) => boolean
}

const MediaStoreContext = createContext<MediaStoreContextValue | undefined>(undefined)

interface ProviderProps {
  children: ReactNode
}

function toKey(type: MediaType, mediaId: string): string {
  return `${type}_${mediaId}`
}

function getHistoryStorageKey(uid: string): string {
  return `cine_history_${uid}`
}

function readHistoryFromStorage(uid: string): HistoryLog[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(getHistoryStorageKey(uid))
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as HistoryLog[]
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.sort((a, b) => b.timestamp - a.timestamp)
  } catch {
    return []
  }
}

function writeHistoryToStorage(uid: string, entries: HistoryLog[]): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(getHistoryStorageKey(uid), JSON.stringify(entries))
}

function historyId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

export function MediaStoreProvider({ children }: ProviderProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [wishlist, setWishlist] = useState<MediaItem[]>([])
  const [watched, setWatched] = useState<MediaItem[]>([])
  const [history, setHistory] = useState<HistoryLog[]>([])
  const [youtube, setYoutube] = useState<YouTubeEntry[]>([])
  const [seriesProgress, setSeriesProgress] = useState<SeriesProgress[]>([])

  useEffect(() => {
    if (!user) {
      setWishlist([])
      setWatched([])
      setHistory([])
      setYoutube([])
      setSeriesProgress([])
      setLoading(false)
      return
    }

    setLoading(true)

    const userDocRef = doc(db, 'users', user.uid)
    void setDoc(userDocRef, {
      uid: user.uid,
      email: user.email,
      updatedAt: Date.now(),
    }, { merge: true })

    setHistory(readHistoryFromStorage(user.uid))

    const unsubscribers = [
      onSnapshot(
        query(collection(db, 'users', user.uid, 'wishlist'), orderBy('createdAt', 'desc')),
        (snapshot) => {
          setWishlist(snapshot.docs.map((docSnap) => docSnap.data() as MediaItem))
          setLoading(false)
        },
      ),
      onSnapshot(
        query(collection(db, 'users', user.uid, 'watched'), orderBy('createdAt', 'desc')),
        (snapshot) => {
          setWatched(snapshot.docs.map((docSnap) => docSnap.data() as MediaItem))
        },
      ),
      onSnapshot(
        query(collection(db, 'users', user.uid, 'youtube'), orderBy('createdAt', 'desc')),
        (snapshot) => {
          setYoutube(
            snapshot.docs.map((docSnap) => {
              const data = docSnap.data() as Omit<YouTubeEntry, 'id'>
              return { ...data, id: docSnap.id }
            }),
          )
        },
      ),
      onSnapshot(
        query(collection(db, 'users', user.uid, 'seriesProgress'), orderBy('updatedAt', 'desc')),
        (snapshot) => {
          setSeriesProgress(snapshot.docs.map((docSnap) => docSnap.data() as SeriesProgress))
        },
      ),
    ]

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe())
    }
  }, [user])

  const addHistory = useCallback(
    async (event: Omit<HistoryLog, 'id' | 'timestamp'>) => {
      if (!user) {
        return
      }

      const nextEntry: HistoryLog = {
        id: historyId(),
        ...event,
        timestamp: Date.now(),
      }

      setHistory((prev) => {
        const next = [nextEntry, ...prev].sort((a, b) => b.timestamp - a.timestamp)
        writeHistoryToStorage(user.uid, next)
        return next
      })
    },
    [user],
  )

  const isInWishlist = useCallback(
    (id: string) => wishlist.some((entry) => entry.id === id),
    [wishlist],
  )

  const isInWatched = useCallback((id: string) => watched.some((entry) => entry.id === id), [watched])

  const toggleWishlist = useCallback(
    async (item: FeedItem) => {
      if (!user) {
        return
      }

      const docId = toKey(item.type, item.mediaId)
      const ref = doc(db, 'users', user.uid, 'wishlist', docId)
      const exists = wishlist.some((entry) => entry.id === docId)

      if (exists) {
        await deleteDoc(ref)
        await addHistory({
          action: 'removed_wishlist',
          itemName: item.title,
          itemType: item.type,
        })
      } else {
        const payload: MediaItem = {
          id: docId,
          mediaId: item.mediaId,
          title: item.title,
          posterUrl: item.posterUrl,
          backdropUrl: item.backdropUrl,
          releaseDate: item.releaseDate,
          rating: item.rating,
          overview: item.overview,
          type: item.type,
          createdAt: Date.now(),
        }

        await setDoc(ref, payload)
        await addHistory({
          action: 'added_wishlist',
          itemName: item.title,
          itemType: item.type,
        })
      }
    },
    [addHistory, user, wishlist],
  )

  const toggleWatched = useCallback(
    async (item: FeedItem) => {
      if (!user) {
        return
      }

      const docId = toKey(item.type, item.mediaId)
      const ref = doc(db, 'users', user.uid, 'watched', docId)
      const exists = watched.some((entry) => entry.id === docId)

      if (exists) {
        await deleteDoc(ref)
        await addHistory({
          action: 'removed_watched',
          itemName: item.title,
          itemType: item.type,
        })
      } else {
        const payload: MediaItem = {
          id: docId,
          mediaId: item.mediaId,
          title: item.title,
          posterUrl: item.posterUrl,
          backdropUrl: item.backdropUrl,
          releaseDate: item.releaseDate,
          rating: item.rating,
          overview: item.overview,
          type: item.type,
          createdAt: Date.now(),
        }

        await setDoc(ref, payload)
        await addHistory({
          action: 'added_watched',
          itemName: item.title,
          itemType: item.type,
        })
      }
    },
    [addHistory, user, watched],
  )

  const addYouTube = useCallback(
    async (entry: Omit<YouTubeEntry, 'id' | 'createdAt'>) => {
      if (!user) {
        return
      }

      await addDoc(collection(db, 'users', user.uid, 'youtube'), {
        ...entry,
        createdAt: Date.now(),
      })

      await addHistory({
        action: 'added_youtube',
        itemName: entry.title,
        itemType: 'youtube',
      })
    },
    [addHistory, user],
  )

  const removeYouTube = useCallback(
    async (id: string, title: string) => {
      if (!user) {
        return
      }

      await deleteDoc(doc(db, 'users', user.uid, 'youtube', id))

      await addHistory({
        action: 'removed_youtube',
        itemName: title,
        itemType: 'youtube',
      })
    },
    [addHistory, user],
  )

  const markEpisodeWatched = useCallback(
    async (payload: {
      series: {
        seriesId: string
        title: string
        posterUrl: string
        backdropUrl: string
        rating: number
        totalSeasons: number
        totalEpisodes: number
      }
      episode: EpisodeProgress
    }) => {
      if (!user) {
        return
      }

      const seriesDocId = payload.series.seriesId
      const episodeKey = `${payload.episode.seasonNumber}-${payload.episode.episodeNumber}`
      const existing = seriesProgress.find((entry) => entry.seriesId === seriesDocId)
      const currentKeys = existing?.watchedEpisodeKeys ?? []
      const watched = currentKeys.includes(episodeKey)
      const watchedEpisodeKeys = watched
        ? currentKeys.filter((key) => key !== episodeKey)
        : [...currentKeys, episodeKey]

      const nextDoc: SeriesProgress = {
        id: seriesDocId,
        seriesId: payload.series.seriesId,
        title: payload.series.title,
        posterUrl: payload.series.posterUrl,
        backdropUrl: payload.series.backdropUrl,
        rating: payload.series.rating,
        totalSeasons: payload.series.totalSeasons,
        totalEpisodes: payload.series.totalEpisodes,
        watchedEpisodeKeys,
        lastEpisode: payload.episode,
        updatedAt: Date.now(),
      }

      await setDoc(doc(db, 'users', user.uid, 'seriesProgress', seriesDocId), nextDoc)

      await addHistory({
        action: watched ? 'unwatched_episode' : 'watched_episode',
        itemName: `${payload.series.title} S${payload.episode.seasonNumber}E${payload.episode.episodeNumber}`,
        itemType: 'series',
      })
    },
    [addHistory, seriesProgress, user],
  )

  const hasEpisodeWatched = useCallback(
    (seriesId: string, seasonNumber: number, episodeNumber: number) => {
      const progress = seriesProgress.find((entry) => entry.seriesId === seriesId)
      if (!progress) {
        return false
      }

      return progress.watchedEpisodeKeys.includes(`${seasonNumber}-${episodeNumber}`)
    },
    [seriesProgress],
  )

  const continueWatching = useMemo(
    () =>
      seriesProgress.filter(
        (item) => item.watchedEpisodeKeys.length > 0 && item.watchedEpisodeKeys.length < item.totalEpisodes,
      ),
    [seriesProgress],
  )

  const value = useMemo<MediaStoreContextValue>(
    () => ({
      loading,
      wishlist,
      watched,
      history,
      youtube,
      seriesProgress,
      continueWatching,
      isInWishlist,
      isInWatched,
      toggleWishlist,
      toggleWatched,
      addYouTube,
      removeYouTube,
      markEpisodeWatched,
      hasEpisodeWatched,
    }),
    [
      addYouTube,
      continueWatching,
      hasEpisodeWatched,
      history,
      isInWatched,
      isInWishlist,
      loading,
      markEpisodeWatched,
      removeYouTube,
      seriesProgress,
      toggleWatched,
      toggleWishlist,
      watched,
      wishlist,
      youtube,
    ],
  )

  return <MediaStoreContext.Provider value={value}>{children}</MediaStoreContext.Provider>
}

export function useMediaStore(): MediaStoreContextValue {
  const context = useContext(MediaStoreContext)
  if (!context) {
    throw new Error('useMediaStore must be used within MediaStoreProvider')
  }

  return context
}