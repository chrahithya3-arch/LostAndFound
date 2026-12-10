import { useRef, useState } from 'react'
import { Upload, X, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

interface Props {
  value: string | null
  onChange: (url: string | null) => void
  label?: string
}

/**
 * Uploads an image to Supabase Storage (public bucket "item-images") and
 * stores its public URL. Falls back to a local object URL preview if storage
 * is unavailable so the form still works during development.
 */
export function ImageUpload({ value, onChange, label }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [localPreview, setLocalPreview] = useState<string | null>(null)

  async function handleFile(file: File) {
    setError(null)
    setBusy(true)
    try {
      const { data: userData } = await supabase.auth.getUser()
      const folder = userData.user?.id
      if (!folder) throw new Error('not signed in')
      const ext = file.name.split('.').pop() || 'jpg'
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('item-images')
        .upload(path, file, { cacheControl: '3600', upsert: false })
      if (upErr) throw upErr
      const { data } = supabase.storage.from('item-images').getPublicUrl(path)
      setLocalPreview(null)
      onChange(data.publicUrl)
    } catch {
      // Storage unavailable: keep a local preview so the flow still completes.
      const url = URL.createObjectURL(file)
      setLocalPreview(url)
      onChange(url)
      setError('Image saved for this session only (storage unavailable).')
    } finally {
      setBusy(false)
    }
  }

  function clear() {
    onChange(null)
    setLocalPreview(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const shown = value || localPreview

  return (
    <div>
      {label && <span className="label">{label}</span>}
      {shown ? (
        <div className="relative w-fit">
          <img
            src={shown}
            alt="Item preview"
            className="h-40 w-40 rounded-2xl object-cover border border-peach-200 shadow-soft"
          />
          <button
            type="button"
            onClick={clear}
            className="absolute -top-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-coral-500 text-white shadow-md hover:scale-110 transition-transform"
            style={{ background: '#E88E75' }}
            aria-label="Remove image"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-peach-300 bg-peach-50 text-ink-soft transition-colors hover:bg-peach-100 hover:text-peach-600 cursor-pointer"
        >
          {busy ? (
            <Loader2 className="animate-spin" size={24} />
          ) : (
            <Upload size={24} />
          )}
          <span className="text-sm font-medium">
            {busy ? 'Uploading…' : 'Click to upload an image'}
          </span>
        </button>
      )}
      {error && <p className="mt-1.5 text-xs text-amber-600">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) handleFile(f)
        }}
      />
    </div>
  )
}
