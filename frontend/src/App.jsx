import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import ChatBubble from './components/ChatBubble'
import InputBox from './components/InputBox'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/chat'

const initialChats = [
  {
    id: 'welcome',
    title: 'Welcome conversation',
    preview: 'Ask about symptoms, diagnoses, or treatment options.',
    mode: 'clinical',
  },
]

const fallbackResponse = {
  content:
    'I am having trouble reaching the backend right now. Please make sure the FastAPI server is running and try again.',
  segments: {
    symptoms: 'Unavailable',
    condition: 'Backend connection issue',
    advice: 'Start the backend server and retry the request.',
  },
  severity: 'high',
  confidence: 0.12,
}

function parseResponse(text, clinicalMode) {
  const lower = text.toLowerCase()
  const severity =
    lower.includes('urgent') || lower.includes('emergency') || lower.includes('severe')
      ? 'high'
      : lower.includes('mild') || lower.includes('monitor')
        ? 'low'
        : 'medium'

  const chunks = text.split(/\n\s*\n/)
  const symptoms = chunks[0] || text
  const condition = chunks[1] || 'Possible causes based on retrieved medical context.'
  const advice =
    chunks[2] ||
    'Please consult a healthcare professional for personalized advice.'

  const simple = clinicalMode
    ? ''
    : `In simple terms: ${text
        .replace(/\s+/g, ' ')
        .replace(/\b(the|and|or|with|that|this|these|those)\b/gi, '')}`

  return {
    content: text,
    explanation: simple,
    segments: { symptoms, condition, advice },
    severity,
    confidence: 0.82,
  }
}

export default function App() {
  const [chatSessions, setChatSessions] = useState(initialChats)
  const [activeChatId, setActiveChatId] = useState(initialChats[0].id)
  const [messagesByChat, setMessagesByChat] = useState({
    welcome: [
      {
        id: 'a1',
        role: 'assistant',
        ...parseResponse(
          'Welcome to MediAI Assistant. Ask about symptoms, a condition, or treatment guidance.',
          true,
        ),
      },
    ],
  })
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [clinicalMode, setClinicalMode] = useState(true)
  const [backendHealthy, setBackendHealthy] = useState(true)
  const [theme, setTheme] = useState('dark')
  const [selectedFiles, setSelectedFiles] = useState([])
  const [isListening, setIsListening] = useState(false)

  const scrollRef = useRef(null)
  const fileInputRef = useRef(null)
  const recognitionRef = useRef(null)

  const activeMessages = messagesByChat[activeChatId] || []
  const isLight = theme === 'light'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [activeMessages.length, isSending])

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  function newChat() {
    const id = `chat-${Date.now()}`
    const nextChat = {
      id,
      title: 'New medical chat',
      preview: 'Conversation ready',
      mode: clinicalMode ? 'clinical' : 'simple',
    }

    setChatSessions((current) => [nextChat, ...current])
    setMessagesByChat((current) => ({ ...current, [id]: [] }))
    setActiveChatId(id)
    setInput('')
    setSelectedFiles([])
  }

  async function sendMessage(messageText = input) {
    const trimmed = messageText.trim()
    if (!trimmed || isSending) return

    const attachmentNote =
      selectedFiles.length > 0
        ? `\n\nAttached files: ${selectedFiles.map((file) => file.name).join(', ')}`
        : ''
    const outboundMessage = `${trimmed}${attachmentNote}`

    const userMessage = { id: `u-${Date.now()}`, role: 'user', content: trimmed }
    const assistantId = `a-${Date.now()}`

    setMessagesByChat((current) => ({
      ...current,
      [activeChatId]: [
        ...(current[activeChatId] || []),
        userMessage,
        { id: assistantId, role: 'assistant', isTyping: true },
      ],
    }))
    setInput('')
    setIsSending(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_query: outboundMessage }),
      })

      if (!response.ok) {
        throw new Error(`Backend returned ${response.status}`)
      }

      const data = await response.json()
      const assistantText = data?.answer || fallbackResponse.content
      const parsed = parseResponse(assistantText, clinicalMode)
      setBackendHealthy(true)

      setMessagesByChat((current) => ({
        ...current,
        [activeChatId]: (current[activeChatId] || []).map((message) =>
          message.id === assistantId
            ? { id: assistantId, role: 'assistant', ...parsed, isTyping: false }
            : message,
        ),
      }))

      setChatSessions((current) =>
        current.map((chat) =>
          chat.id === activeChatId
            ? {
                ...chat,
                preview: trimmed.slice(0, 72),
                title:
                  chat.title === 'New medical chat'
                    ? trimmed.slice(0, 36) || chat.title
                    : chat.title,
                mode: clinicalMode ? 'clinical' : 'simple',
              }
            : chat,
        ),
      )
    } catch (error) {
      setBackendHealthy(false)
      setMessagesByChat((current) => ({
        ...current,
        [activeChatId]: (current[activeChatId] || []).map((message) =>
          message.id === assistantId
            ? { id: assistantId, role: 'assistant', ...fallbackResponse, isTyping: false }
            : message,
        ),
      }))
    } finally {
      setSelectedFiles([])
      setIsSending(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  function explainInSimpleTerms(messageId) {
    setMessagesByChat((current) => ({
      ...current,
      [activeChatId]: (current[activeChatId] || []).map((message) =>
        message.id === messageId
          ? {
              ...message,
              explanation:
                'Simple explanation: this response summarizes likely causes, symptoms, and next steps in plain language. If symptoms worsen, seek care quickly.',
            }
          : message,
      ),
    }))
  }

  function toggleListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser.')
      return
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript || ''
      setInput((prev) => `${prev}${prev ? ' ' : ''}${transcript}`)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.onerror = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    setIsListening(true)
    recognition.start()
  }

  function triggerFileUpload() {
    fileInputRef.current?.click()
  }

  const activeTitle = useMemo(
    () =>
      chatSessions.find((chat) => chat.id === activeChatId)?.title ||
      'MediAI Assistant',
    [activeChatId, chatSessions],
  )

  return (
    <div
      className={`h-screen overflow-hidden ${
        isLight
          ? 'theme-light bg-gradient-to-b from-slate-100 via-sky-50 to-cyan-50 text-slate-900'
          : 'theme-dark bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.2),_transparent_28%),radial-gradient(circle_at_right,_rgba(16,185,129,0.12),_transparent_22%),linear-gradient(180deg,#07111f_0%,#050a13_100%)] text-slate-100'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1600px] min-h-0 flex-col lg:flex-row">
        <Sidebar
          chats={chatSessions}
          activeId={activeChatId}
          onSelectChat={setActiveChatId}
          onNewChat={newChat}
          theme={theme}
        />

        <main className="flex min-h-0 flex-1 flex-col px-4 py-4 lg:px-6 lg:py-6">
          <div className="glass-panel mb-4 flex items-center justify-between rounded-[28px] px-5 py-4">
            <div>
              <p
                className={`text-xs uppercase tracking-[0.32em] ${
                  isLight ? 'text-sky-700/80' : 'text-cyan-200/70'
                }`}
              >
                Medical AI RAG Chatbot
              </p>
              <h2
                className={`mt-1 flex items-center gap-3 text-xl font-semibold lg:text-2xl ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                <span className="text-gradient">{activeTitle}</span>
                <span className="inline-flex h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.9)]" />
              </h2>
            </div>

            <div className="flex items-center gap-2 lg:gap-3">
              <button
                onClick={() => setTheme((curr) => (curr === 'dark' ? 'light' : 'dark'))}
                className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
                  isLight
                    ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                {isLight ? 'Dark theme' : 'Light theme'}
              </button>
              <button
                onClick={() => setClinicalMode((current) => !current)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] transition ${
                  isLight
                    ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                {clinicalMode ? 'Clinical Mode' : 'Simple Mode'}
              </button>
              <div
                className={`hidden items-center gap-2 rounded-full border px-4 py-2 text-xs md:flex ${
                  backendHealthy
                    ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100'
                    : 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendHealthy ? 'bg-emerald-300' : 'bg-rose-300'
                  }`}
                />
                {backendHealthy ? 'Live backend connected' : 'Backend disconnected'}
              </div>
            </div>
          </div>

          <div className="glass-panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-[32px]">
            <div
              ref={scrollRef}
              className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8"
            >
              <AnimatePresence initial={false}>
                {activeMessages.map((message) => (
                  <div key={message.id} className="space-y-3">
                    <ChatBubble message={message} />
                    {message.role === 'assistant' && !message.isTyping && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pl-2">
                        <p className="text-xs text-slate-500">
                          Disclaimer: This is not a medical diagnosis.
                        </p>
                        <button
                          onClick={() => explainInSimpleTerms(message.id)}
                          className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-100 transition hover:bg-cyan-400/20"
                        >
                          Explain in simple terms
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </AnimatePresence>

              {isSending && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 px-2 text-sm text-slate-400"
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                  Generating medical response...
                </motion.div>
              )}
            </div>

            <div className="border-t border-white/10 p-4 sm:p-5">
              <InputBox
                value={input}
                onChange={setInput}
                onSend={() => sendMessage()}
                onVoice={toggleListening}
                onUpload={triggerFileUpload}
                onFilesSelected={setSelectedFiles}
                disabled={isSending}
                onKeyDown={handleKeyDown}
                selectedFiles={selectedFiles}
                fileInputRef={fileInputRef}
                isListening={isListening}
                theme={theme}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
