'use client'

import { ChangeEvent, FormEvent, KeyboardEvent, useMemo, useRef, useState } from 'react'
import { Bot, FileText, Paperclip, Send, User, X } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Button from '@/components/ui/Button'

type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
  createdAt: Date
}

export default function RiaPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'assistant-1',
      role: 'assistant',
      text: 'Hi, I am RIA. Share your capstone idea, abstract, or document and I will help you refine it.',
      createdAt: new Date(),
    },
  ])
  const [inputText, setInputText] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const canSend = useMemo(
    () => inputText.trim().length > 0 || uploadedFiles.length > 0,
    [inputText, uploadedFiles.length]
  )

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files || [])
    if (selected.length === 0) return
    setUploadedFiles((prev) => [...prev, ...selected])
    event.target.value = ''
  }

  const removeFile = (fileName: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.name !== fileName))
  }

  const resizeComposer = (value: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const computedStyles = window.getComputedStyle(textarea)
    const lineHeight = Number.parseFloat(computedStyles.lineHeight || '20') || 20
    const verticalPadding = 24 // matches py-3 top+bottom
    const singleLineHeight = lineHeight + verticalPadding
    const fiveLineHeight = lineHeight * 5 + verticalPadding

    textarea.style.height = `${singleLineHeight}px`

    const requiredHeight = textarea.scrollHeight
    const shouldExpand = value.includes('\n') || requiredHeight > singleLineHeight + 2
    const targetHeight = shouldExpand
      ? Math.min(requiredHeight, fiveLineHeight)
      : singleLineHeight

    textarea.style.height = `${targetHeight}px`
    textarea.style.overflowY = requiredHeight > fiveLineHeight ? 'auto' : 'hidden'
  }

  const sendMessage = () => {
    if (!canSend) return

    const fileSummary =
      uploadedFiles.length > 0
        ? `\n\nAttached: ${uploadedFiles.map((file) => file.name).join(', ')}`
        : ''

    const payloadText = inputText.trim() || 'Shared document(s) for review.'
    const nextUserMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: `${payloadText}${fileSummary}`,
      createdAt: new Date(),
    }

    const nextAssistantMessage: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: `## Received\nRIA backend is not connected yet.\n\n### What works now\n- Multi-line input\n- File attachment UI\n- Markdown response rendering\n\n### Next API step\n\`\`\`ts\nPOST /api/ria/chat\n\`\`\`\n`,
      createdAt: new Date(),
    }

    setMessages((prev) => [...prev, nextUserMessage, nextAssistantMessage])
    setInputText('')
    setUploadedFiles([])
    resizeComposer('')
  }

  const handleSend = (event: FormEvent) => {
    event.preventDefault()
    sendMessage()
  }

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="-mx-4 lg:-mx-10 -mt-3 lg:-mt-1 -mb-6 lg:-mb-8 h-[calc(100vh-64px)] lg:h-[calc(100vh-32px)] bg-slate-50 flex flex-col overflow-hidden">
      <div className="shrink-0 px-4 pt-1 pb-2">
        <section className="animate-enter rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 px-4 py-3">
          <div className="flex items-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-600">
              RIA · RACE Intelligence Assistant
            </p>
          </div>
        </section>
        <section className="mt-2 animate-enter rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Capstone Process FAQ</p>
          <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-sm font-semibold text-slate-900">Proposal Submission</p>
              <p className="mt-1 text-xs text-slate-600">Submit CAPSTONE 1 idea and wait for admin decision.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-sm font-semibold text-slate-900">Mentor Assigned</p>
              <p className="mt-1 text-xs text-slate-600">Admin assigns mentor details after proposal approval.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-sm font-semibold text-slate-900">Report & PPT</p>
              <p className="mt-1 text-xs text-slate-600">Upload report/ppt/assets for CAPSTONE 2 review.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-sm font-semibold text-slate-900">Viva</p>
              <p className="mt-1 text-xs text-slate-600">Admin schedules viva, then CAPSTONE closes.</p>
            </div>
          </div>
        </section>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.map((message) => {
          const isAssistant = message.role === 'assistant'
          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${isAssistant ? 'w-full' : 'justify-end'}`}
            >
              {isAssistant && (
                <div className="h-8 w-8 rounded-xl border border-orange-200 bg-white text-orange-600 inline-flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`text-sm leading-6 whitespace-pre-line ${
                  isAssistant
                    ? 'w-full text-slate-700 py-1 pr-2'
                    : 'max-w-[80%] rounded-2xl px-4 py-3 bg-orange-500 text-white shadow-sm'
                }`}
              >
                {isAssistant ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ children }) => <h1 className="text-xl font-bold text-slate-900 mt-1 mb-3">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-lg font-semibold text-slate-900 mt-1 mb-2">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-base font-semibold text-slate-900 mt-1 mb-2">{children}</h3>,
                      p: ({ children }) => <p className="text-sm leading-7 text-slate-700 mb-2">{children}</p>,
                      ul: ({ children }) => <ul className="list-disc pl-5 space-y-1.5 mb-3">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1.5 mb-3">{children}</ol>,
                      li: ({ children }) => <li className="text-sm text-slate-700 leading-6">{children}</li>,
                      code: ({ className, children, ...props }) => {
                        const isBlock = Boolean(className?.includes('language-'))
                        if (!isBlock) {
                          return (
                            <code
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[12px] text-slate-800"
                              {...props}
                            >
                              {children}
                            </code>
                          )
                        }
                        return (
                          <code className={`${className ?? ''} text-[12px]`} {...props}>
                            {children}
                          </code>
                        )
                      },
                      pre: ({ children }) => (
                        <pre className="mb-3 overflow-x-auto rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800">
                          {children}
                        </pre>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="mb-3 border-l-4 border-orange-200 pl-3 text-slate-600 italic">
                          {children}
                        </blockquote>
                      ),
                    }}
                  >
                    {message.text}
                  </ReactMarkdown>
                ) : (
                  message.text
                )}
              </div>
              {!isAssistant && (
                <div className="h-8 w-8 rounded-xl border border-slate-200 bg-white text-slate-600 inline-flex items-center justify-center shrink-0">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="sticky bottom-0 z-20 shrink-0 bg-transparent px-4 py-1.5">
        {uploadedFiles.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2 max-w-5xl mx-auto">
            {uploadedFiles.map((file) => (
              <div
                key={`${file.name}-${file.lastModified}`}
                className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-xs text-orange-700"
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="max-w-[180px] truncate">{file.name}</span>
                <button
                  type="button"
                  className="text-orange-600 hover:text-orange-700"
                  onClick={() => removeFile(file.name)}
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSend} className="relative max-w-5xl mx-auto">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt,.rtf,.ppt,.pptx"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(event) => {
              const nextValue = event.target.value
              setInputText(nextValue)
              resizeComposer(nextValue)
            }}
            onKeyDown={handleComposerKeyDown}
            placeholder="Ask RIA about your capstone, abstract, milestones, or publication plan..."
            rows={1}
            className="w-full resize-none rounded-2xl border border-slate-200 pl-12 pr-12 py-2 text-sm leading-6 text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[42px]"
          />
          <Button
            type="button"
            variant="ghost"
            className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 !p-0 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50"
            onClick={() => fileInputRef.current?.click()}
            title="Upload document"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <Button
            type="submit"
            disabled={!canSend}
            variant="ghost"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 !p-0 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50 disabled:text-slate-300"
            title="Send"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}
