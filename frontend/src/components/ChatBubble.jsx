import { AnimatePresence, motion } from 'framer-motion'
import { highlightMedicalTerms } from '../lib/keywords'

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.2s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.1s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-300" />
    </div>
  )
}

function SeverityPill({ severity }) {
  const styles = {
    low: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200',
    medium: 'border-amber-400/20 bg-amber-400/10 text-amber-200',
    high: 'border-rose-400/20 bg-rose-400/10 text-rose-200',
  }

  return (
    <span className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] ${styles[severity]}`}>
      {severity}
    </span>
  )
}

export default function ChatBubble({ message }) {
  const isUser = message.role === 'user'
  const segments = message.segments || {}
  const severity = message.severity || 'medium'

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end"
      >
        <div className="max-w-[92%] rounded-[28px] rounded-tr-md border border-cyan-400/15 bg-gradient-to-br from-cyan-400/20 to-blue-500/10 px-5 py-4 text-sm text-white shadow-glow lg:max-w-[75%]">
          <p className="whitespace-pre-wrap leading-7">{message.content}</p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-start"
    >
      <div className="max-w-[96%] rounded-[28px] rounded-tl-md border border-white/10 bg-slate-950/75 px-5 py-5 text-slate-100 shadow-glow lg:max-w-[85%]">
        {message.isTyping ? (
          <TypingDots />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-cyan-100">
                AI Response
              </span>
              <SeverityPill severity={severity} />
              {typeof message.confidence === 'number' && (
                <div className="flex min-w-[180px] items-center gap-3 text-xs text-slate-400">
                  <span>Confidence</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-300 to-blue-500"
                      style={{ width: `${Math.round(message.confidence * 100)}%` }}
                    />
                  </div>
                  <span>{Math.round(message.confidence * 100)}%</span>
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <SectionCard title="Symptoms" tone="cyan" text={segments.symptoms || message.content} />
              <SectionCard title="Possible Condition" tone="violet" text={segments.condition || 'Needs clinician review'} />
              <SectionCard title="Advice" tone="emerald" text={segments.advice || 'Seek professional medical advice if symptoms persist or worsen.'} />
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-7 text-slate-200">
              <span
                dangerouslySetInnerHTML={{
                  __html: highlightMedicalTerms(message.content).replace(/\n/g, '<br />'),
                }}
              />
            </div>

            {message.explanation && (
              <div className="mt-3 rounded-2xl border border-slate-700/70 bg-slate-900/80 p-4 text-sm leading-7 text-slate-300">
                <p className="mb-1 text-xs uppercase tracking-[0.3em] text-slate-500">Simple explanation</p>
                <p>{message.explanation}</p>
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  )
}

function SectionCard({ title, tone, text }) {
  const toneStyles = {
    cyan: 'from-cyan-400/15 to-cyan-400/5 border-cyan-400/20 text-cyan-100',
    violet: 'from-violet-400/15 to-violet-400/5 border-violet-400/20 text-violet-100',
    emerald: 'from-emerald-400/15 to-emerald-400/5 border-emerald-400/20 text-emerald-100',
  }

  return (
    <div className={`rounded-3xl border bg-gradient-to-br p-4 ${toneStyles[tone]}`}>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/70">{title}</p>
      <p className="text-sm leading-6 text-slate-100/90">{text}</p>
    </div>
  )
}
