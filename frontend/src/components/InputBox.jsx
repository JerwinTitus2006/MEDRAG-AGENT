import { motion } from 'framer-motion'

export default function InputBox({
  value,
  onChange,
  onSend,
  onVoice,
  onUpload,
  onFilesSelected,
  disabled,
  onKeyDown,
  selectedFiles,
  fileInputRef,
  isListening,
  theme,
}) {
  const isLight = theme === 'light'

  return (
    <div className={`glass-panel rounded-3xl p-4 shadow-glow ${isLight ? 'border-slate-300/70' : 'border-white/10'}`}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label className={`mb-2 block text-xs uppercase tracking-[0.3em] ${isLight ? 'text-slate-600' : 'text-slate-500'}`}>
            Medical query
          </label>
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={onKeyDown}
            rows={3}
            placeholder="Describe symptoms, ask about a condition, or request a simpler explanation..."
            className={`min-h-[92px] w-full resize-none rounded-2xl border px-4 py-3 text-sm outline-none transition placeholder:text-slate-500 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-500/20 ${
              isLight
                ? 'border-slate-300/90 bg-white/80 text-slate-900'
                : 'border-white/10 bg-slate-950/70 text-slate-100'
            }`}
          />

          {selectedFiles.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedFiles.map((file) => (
                <span
                  key={file.name + file.size}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    isLight
                      ? 'border-sky-300 bg-sky-50 text-sky-700'
                      : 'border-cyan-400/25 bg-cyan-400/10 text-cyan-100'
                  }`}
                >
                  {file.name}
                </span>
              ))}
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(event) => onFilesSelected(Array.from(event.target.files || []))}
        />

        <div className="flex gap-3 lg:w-auto lg:flex-col">
          <button
            type="button"
            onClick={onVoice}
            className={`rounded-2xl border px-4 py-3 text-sm transition hover:-translate-y-0.5 ${
              isListening
                ? 'border-rose-400/40 bg-rose-500/20 text-rose-100'
                : isLight
                  ? 'border-slate-300 bg-white/80 text-slate-700 hover:bg-white'
                  : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
            aria-label="Voice input"
          >
            {isListening ? 'Listening...' : 'Voice'}
          </button>
          <button
            type="button"
            onClick={onUpload}
            className={`rounded-2xl border px-4 py-3 text-sm transition hover:-translate-y-0.5 ${
              isLight
                ? 'border-slate-300 bg-white/80 text-slate-700 hover:bg-white'
                : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
            aria-label="File upload"
          >
            Upload
          </button>
          <motion.button
            type="button"
            onClick={onSend}
            disabled={disabled}
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
            className="rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            Send
          </motion.button>
        </div>
      </div>
    </div>
  )
}
