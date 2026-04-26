'use client'

import { ChangeEvent, FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Bot, FileText, Paperclip, Send, Square, User, X } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Button from '@/components/ui/Button'

type ChatMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
  thinkingText?: string
  createdAt: Date
}

const AVAILABLE_MODELS = [
  'minimaxai/minimax-m2.7',
  'minimaxai/minimax-m2.5',
  'z-ai/glm-5.1',
  'z-ai/glm5',
  'z-ai/glm4.7',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'moonshotai/kimi-k2.5',
  'moonshotai/kimi-k2-thinking',
  'moonshotai/kimi-k2-instruct',
  'deepseek-ai/deepseek-v4-flash',
  'deepseek-ai/deepseek-v4-pro',
  'deepseek-ai/deepseek-v3.2',
  'deepseek-ai/deepseek-v3.1-terminus',
  'deepseek-ai/deepseek-coder-6.7b-instruct',
  'meta/llama-4-maverick-17b-128e-instruct',
  'meta/llama-3.3-70b-instruct',
  'meta/llama-3.2-90b-vision-instruct',
  'meta/llama-3.2-11b-vision-instruct',
  'meta/llama-3.2-3b-instruct',
  'meta/llama-3.2-1b-instruct',
  'meta/llama-3.1-405b-instruct',
  'meta/llama-3.1-70b-instruct',
  'meta/llama-3.1-8b-instruct',
  'meta/llama-guard-4-12b',
  'meta/llama2-70b',
  'meta/codellama-70b',
  'google/gemma-4-31b-it',
  'google/gemma-3-27b-it',
  'google/gemma-3-12b-it',
  'google/gemma-3-4b-it',
  'google/gemma-2-27b-it',
  'google/gemma-2-9b-it',
  'google/gemma-2-2b-it',
  'google/codegemma-1.1-7b',
  'mistralai/mixtral-8x22b-instruct-v0.1',
  'snowflake/arctic'
]

const TypingIndicator = () => (
  <div className="flex items-center gap-1.5 h-6 px-1">
    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
  </div>
)

const extractText = (node: any): string => {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node && node.props && node.props.children) {
    return extractText(node.props.children);
  }
  return '';
};

const CodeBlock = ({ children, ...props }: any) => {
  const [isCopied, setIsCopied] = useState(false)
  let language = 'Code'
  if (children && children.props && children.props.className) {
    const match = /language-(\w+)/.exec(children.props.className)
    if (match) {
      language = match[1]
    }
  }

  const handleCopy = () => {
    const text = extractText(children)
    navigator.clipboard.writeText(text)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <div className="my-4 overflow-hidden rounded-2xl bg-[#0d1117] shadow-lg border border-slate-800">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#161b22] border-b border-slate-800/80">
        <div className="flex gap-1.5 items-center">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56] shadow-sm"></div>
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e] shadow-sm"></div>
          <div className="w-3 h-3 rounded-full bg-[#27c93f] shadow-sm"></div>
          <span className="ml-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{language}</span>
        </div>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-medium text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700/50 rounded-md transition-colors"
        >
          {isCopied ? (
            <>
              <svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-slate-300 font-mono" {...props}>
        {children}
      </pre>
    </div>
  )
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
  const [selectedModel, setSelectedModel] = useState('openai/gpt-oss-120b')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const abortControllerRef = useRef<AbortController | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState(true)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleScroll = () => {
    const container = scrollContainerRef.current
    if (!container) return
    const { scrollTop, scrollHeight, clientHeight } = container
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100
    setIsAutoScrollEnabled(isAtBottom)
  }

  useEffect(() => {
    if (isAutoScrollEnabled) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
    }
  }, [messages])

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

  const sendMessage = async () => {
    if (!canSend) return

    const fileSummary =
      uploadedFiles.length > 0
        ? `\n\nAttached: ${uploadedFiles.map((file) => file.name).join(', ')}`
        : ''

    const payloadText = inputText.trim() || 'Shared document(s) for review.'
    const fullText = `${payloadText}${fileSummary}`
    
    const nextUserMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: fullText,
      createdAt: new Date(),
    }

    const assistantId = `assistant-${Date.now()}`
    const nextAssistantMessage: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      createdAt: new Date(),
    }

    setIsAutoScrollEnabled(true)
    const updatedMessages = [...messages, nextUserMessage]
    setMessages([...updatedMessages, nextAssistantMessage])
    setInputText('')
    setUploadedFiles([])
    resizeComposer('')

    const abortController = new AbortController()
    abortControllerRef.current = abortController
    setIsStreaming(true)

    try {
      const res = await fetch('/api/v1/ria/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, text: m.text })),
          model: selectedModel,
        }),
        signal: abortController.signal,
      })

      if (!res.ok) throw new Error('API request failed')
      if (!res.body) throw new Error('No body in response')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let assistantText = ''
      let assistantThinking = ''
      let buffer = ''
      let isInsideThinkTag = false

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' 
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim()
            if (dataStr === '[DONE]') continue
            
            try {
              const data = JSON.parse(dataStr)
              let deltaContent = data.choices[0]?.delta?.content || ''
              let deltaReasoning = data.choices[0]?.delta?.reasoning_content || data.choices[0]?.delta?.thought || ''
              
              // Handle <think> tags natively embedded in content stream
              if (deltaContent) {
                if (deltaContent.includes('<think>')) {
                  isInsideThinkTag = true
                  deltaContent = deltaContent.replace('<think>', '')
                }
                if (deltaContent.includes('</think>')) {
                  isInsideThinkTag = false
                  const parts = deltaContent.split('</think>')
                  deltaReasoning += parts[0]
                  deltaContent = parts[1] || ''
                } else if (isInsideThinkTag) {
                  deltaReasoning += deltaContent
                  deltaContent = ''
                }
              }

              if (deltaContent || deltaReasoning) {
                assistantText += deltaContent
                assistantThinking += deltaReasoning
                
                setMessages(prev => 
                  prev.map(msg => 
                    msg.id === assistantId ? { ...msg, text: assistantText, thinkingText: assistantThinking } : msg
                  )
                )
              }
            } catch (e) {
              // Ignore parse errors from partial chunks if any
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Stream stopped by user')
      } else {
        console.error(error)
        setMessages(prev => 
          prev.map(msg => 
            msg.id === assistantId ? { ...msg, text: 'Sorry, I encountered an error. Please try again.' } : msg
          )
        )
      }
    } finally {
      setIsStreaming(false)
      abortControllerRef.current = null
    }
  }

  const stopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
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
    <div className="-mx-4 lg:-mx-8 -my-6 h-[calc(100vh-64px)] bg-slate-50 flex flex-col overflow-hidden">
      <div className="shrink-0 px-4 pt-4 pb-2">
        <section className="animate-enter rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-700">
              RIA · RACE Intelligence Assistant
            </p>
          </div>
          <div ref={dropdownRef} className="flex items-center gap-2 relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="bg-white border border-indigo-200 text-indigo-700 text-[11px] rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer flex items-center justify-between min-w-[190px]"
            >
              <span className="truncate">{selectedModel}</span>
              <svg className="w-3.5 h-3.5 ml-2 shrink-0 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="absolute top-full right-0 mt-1.5 w-[240px] bg-white border border-indigo-100 rounded-xl shadow-xl z-20 overflow-hidden">
                <div className="max-h-[320px] overflow-y-auto py-1.5">
                  {AVAILABLE_MODELS.map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setSelectedModel(m)
                        setIsDropdownOpen(false)
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[11px] hover:bg-indigo-50 transition-colors ${
                        selectedModel === m ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-5 py-5 space-y-4"
      >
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
                className={`text-sm leading-6 ${
                  isAssistant
                    ? 'w-full text-slate-700 py-1 pr-2'
                    : 'whitespace-pre-line max-w-[80%] rounded-2xl px-4 py-3 bg-orange-500 text-white shadow-sm'
                }`}
              >
                {isAssistant ? (
                  (message.text === '' && (!message.thinkingText || message.thinkingText === '')) ? (
                    <TypingIndicator />
                  ) : (
                    <div className="flex flex-col w-full">
                      {message.thinkingText && message.thinkingText.length > 0 && (
                        <div className="mb-4 rounded-xl border border-slate-200 bg-white/50 text-xs overflow-hidden shadow-sm">
                          <details className="group" open>
                            <summary className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-slate-500 font-semibold hover:text-slate-700 bg-slate-100/50 uppercase tracking-wide text-[10px]">
                              <svg className="w-3.5 h-3.5 text-indigo-400 group-open:text-indigo-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              Thinking Process
                            </summary>
                            <div className="p-3 pt-2 text-slate-600 whitespace-pre-line leading-relaxed border-t border-slate-100 italic">
                              {message.thinkingText}
                            </div>
                          </details>
                        </div>
                      )}
                      
                      {message.text && (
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
                        const match = /language-(\w+)/.exec(className || '')
                        const isBlock = Boolean(match)
                        if (!isBlock) {
                          return (
                            <code
                              className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[12px] text-indigo-700 font-semibold border border-indigo-100/50"
                              {...props}
                            >
                              {children}
                            </code>
                          )
                        }
                        return (
                          <code className={`${className ?? ''} font-mono`} {...props}>
                            {children}
                          </code>
                        )
                      },
                      pre: ({ children, ...props }: any) => (
                        <CodeBlock {...props}>{children}</CodeBlock>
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
                      )}
                    </div>
                  )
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
        <div ref={messagesEndRef} />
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
          {isStreaming ? (
            <Button
              type="button"
              variant="ghost"
              onClick={stopStreaming}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 !p-0 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
              title="Stop generating"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={!canSend}
              variant="ghost"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 !p-0 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50 disabled:text-slate-300"
              title="Send"
            >
              <Send className="h-4 w-4" />
            </Button>
          )}
        </form>
      </div>
    </div>
  )
}
