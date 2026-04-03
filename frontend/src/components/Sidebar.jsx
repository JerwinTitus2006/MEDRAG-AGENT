import { motion } from 'framer-motion'

export default function Sidebar({ chats, activeId, onSelectChat, onNewChat, theme }) {
  const isLight = theme === 'light'

  return (
    <aside
      className={`hidden h-full w-[320px] shrink-0 flex-col border-r px-5 py-5 backdrop-blur-xl lg:flex ${
        isLight
          ? 'border-slate-300 bg-white/80'
          : 'border-white/10 bg-slate-950/80'
      }`}
    >
      <div className="glass-surface mb-6 rounded-3xl p-5 shadow-glow">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 ring-1 ring-cyan-300/20">
            <div className="h-3 w-3 animate-heartbeat rounded-full bg-cyan-300 shadow-[0_0_30px_rgba(125,211,252,0.85)]" />
          </div>
          <div>
            <p className={`text-sm uppercase tracking-[0.34em] ${isLight ? 'text-sky-700/70' : 'text-cyan-200/70'}`}>Medical AI</p>
            <h1 className={`text-2xl font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>MediAI Assistant</h1>
          </div>
        </div>
        <button
          onClick={onNewChat}
          className="mt-5 w-full rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm font-medium text-cyan-100 transition hover:-translate-y-0.5 hover:bg-cyan-400/20"
        >
          New Chat
        </button>
      </div>

      <div className={`mb-3 flex items-center justify-between px-1 text-xs uppercase tracking-[0.28em] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
        <span>Chat History</span>
        <span>{chats.length}</span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {chats.map((chat) => (
          <motion.button
            key={chat.id}
            whileHover={{ x: 4 }}
            onClick={() => onSelectChat(chat.id)}
            className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
              activeId === chat.id
                ? isLight
                  ? 'border-cyan-300/60 bg-cyan-100 text-slate-900 shadow-glow'
                  : 'border-cyan-300/30 bg-cyan-400/12 text-white shadow-glow'
                : isLight
                  ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  : 'border-white/8 bg-white/5 text-slate-300 hover:bg-white/8'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-sm font-medium">{chat.title}</p>
              <span className={`text-[10px] uppercase tracking-[0.2em] ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>{chat.mode}</span>
            </div>
            <p className={`mt-1 line-clamp-2 text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{chat.preview}</p>
          </motion.button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-xs leading-5 text-amber-100/90">
        This is not a medical diagnosis. For emergencies or severe symptoms, contact local medical services.
      </div>
    </aside>
  )
}
