import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useMediaStore } from '../context/MediaStoreContext'
import { getYouTubeMetadata, getYouTubeVideoId } from '../utils'

export function YouTubePage() {
  const { addYouTube, removeYouTube, youtube } = useMediaStore()
  const [urlInput, setUrlInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
  }, [youtube.length])

  const handleAdd = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmed = urlInput.trim()
    const videoId = getYouTubeVideoId(trimmed)
    if (!videoId) {
      setError('Please paste a valid YouTube link.')
      return
    }

    if (youtube.some((video) => video.videoId === videoId)) {
      setError('This video already exists in your list.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const metadata = await getYouTubeMetadata(trimmed)

      await addYouTube({
        title: metadata.title ?? `YouTube Video ${videoId}`,
        url: trimmed,
        videoId,
        thumbnailUrl: metadata.thumbnailUrl ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      })

      setUrlInput('')
    } catch {
      setError('Failed to save video. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-white">YouTube Playlist</h1>
      <p className="text-zinc-400">Paste links and keep a synced personal video queue.</p>

      <form className="grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={handleAdd}>
        <input
          type="url"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-label="Paste YouTube link"
          className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 outline-none transition focus:border-yellow-300"
        />
        <button
          type="submit"
          className="rounded-full bg-yellow-400 px-4 py-2 font-semibold text-black transition hover:bg-yellow-300"
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save video'}
        </button>
      </form>

      {error && <p className="rounded-lg border border-red-700 bg-red-950/60 p-2 text-sm text-red-200">{error}</p>}

      {youtube.length === 0 && <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-zinc-300">No saved videos yet.</div>}

      {youtube.length > 0 && (
        <div className="space-y-3">
          {youtube.map((video) => (
            <article key={video.id} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 md:grid-cols-[280px_1fr]">
              <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${video.videoId}`}
                  title={video.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-white">{video.title}</h3>
                <a href={video.url} target="_blank" rel="noreferrer" className="text-sm text-yellow-300 hover:text-yellow-200">
                  Open original link
                </a>
                <button
                  type="button"
                  className="rounded-full bg-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-100 transition hover:bg-zinc-600"
                  onClick={() => {
                    void removeYouTube(video.id, video.title)
                  }}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
