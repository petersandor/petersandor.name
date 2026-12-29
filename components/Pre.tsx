'use client'

import { ClipboardDocumentCheckIcon, ClipboardIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'

export default function Pre({ className = '', ...props }: ComponentPropsWithoutRef<'pre'>) {
  const code = useRef<HTMLPreElement>(null)
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (status !== 'copied' && status !== 'failed') return
    const timer = window.setTimeout(() => setStatus('idle'), status === 'failed' ? 5000 : 2000)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copyCode() {
    if (!code.current || status === 'copying') return
    setStatus('copying')
    try {
      await navigator.clipboard.writeText(code.current.textContent)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  const visibility =
    status === 'idle'
      ? 'group-hover/code:opacity-100 focus-visible:opacity-100 [@media(hover:hover)]:opacity-0'
      : ''
  const color = status === 'copied' ? 'text-green-400' : 'text-gray-300'

  return (
    <div className="group/code relative">
      <button
        type="button"
        aria-label="Copy code"
        aria-disabled={status === 'copying'}
        onClick={copyCode}
        className={`absolute top-2 right-2 size-8 cursor-pointer rounded border-2 border-current bg-gray-700 p-1 dark:bg-gray-800 ${color} ${visibility}`}
      >
        {status === 'copied' ? <ClipboardDocumentCheckIcon /> : <ClipboardIcon />}
      </button>
      <span
        role="status"
        className={
          status === 'failed'
            ? 'absolute top-2 right-12 rounded bg-gray-800 px-2 py-1 text-sm text-white'
            : 'sr-only'
        }
      >
        {status === 'failed' && 'Copy failed. Copy the code manually.'}
        {status === 'copied' && 'Code copied'}
      </span>
      <pre ref={code} className={`[@media(hover:none)]:pt-12 ${className}`} {...props} />
    </div>
  )
}
