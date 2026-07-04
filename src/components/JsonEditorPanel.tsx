import { FileDown, FileUp, ImageDown, TriangleAlert } from 'lucide-react'
import { useRef } from 'react'

interface JsonEditorPanelProps {
  editorText: string
  hasError: boolean
  isOpen: boolean
  onEditorTextChange: (value: string) => void
  onJsonFileLoaded: (value: string) => void
  onDownloadJson: () => void
  onDownloadPng: () => void
  onToggle: () => void
}

export function JsonEditorPanel({
  editorText,
  hasError,
  isOpen,
  onEditorTextChange,
  onJsonFileLoaded,
  onDownloadJson,
  onDownloadPng,
  onToggle,
}: JsonEditorPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFileClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = () => {
    const fileInput = fileInputRef.current
    const file = fileInput?.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      onJsonFileLoaded(String(reader.result ?? ''))
    }

    reader.readAsText(file)

    if (fileInput) {
      fileInput.value = ''
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="JSON editor 닫기"
        onClick={onToggle}
        className={`fixed inset-0 z-30 cursor-default bg-black/12 backdrop-blur-[1px] transition-all duration-500 ease-out ${
          isOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      <div
        className={`fixed right-0 top-0 z-40 h-screen w-[min(92vw,460px)] transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-[calc(100%-40px)]'
        }`}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-label={isOpen ? 'JSON editor 닫기' : 'JSON editor 열기'}
          className="absolute left-0 top-1/2 z-50 -translate-y-1/2 rounded-l-2xl border border-r-0 border-slate-200 bg-white/90 px-3 py-4 text-sm font-semibold text-slate-700 shadow-[0_20px_60px_rgba(15,23,42,0.14)] backdrop-blur-xl transition duration-300 hover:bg-sky-50 hover:text-sky-700 cursor-pointer"
        >
          <span className="[writing-mode:vertical-rl] rotate-180 tracking-[0.22em] uppercase">
            JSON Editor
          </span>
        </button>

        <section className="ml-10 flex h-full flex-col border-l border-slate-200/80 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-xl">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileChange}
          />    

          <div className="flex min-h-0 flex-1 flex-col">
            <textarea
              value={editorText}
              spellCheck={false}
              onChange={(event) => onEditorTextChange(event.target.value)}
              className="min-h-0 flex-1 rounded-[22px] border border-slate-200/90 bg-slate-950 px-4 py-3 font-mono text-[12px] leading-5 text-slate-100 shadow-inner outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100/80"
            />

            <div className="mt-2 min-h-6">
              {hasError ? (
                <p className="inline-flex items-center gap-2 text-xs font-medium text-rose-600 sm:text-sm">
                  <TriangleAlert className="size-3.5 sm:size-4" />
                  올바른 JSON 형식이 아닙니다
                </p>
              ) : (
                <p className="text-xs text-slate-400 sm:text-sm">
                  입력이 유효하면 미리보기가 즉시 갱신됩니다.
                </p>
              )}
            </div>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={handleFileClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 sm:text-sm cursor-pointer"
            >
              <FileUp className="size-3.5" />
              불러오기
            </button>
            <button
              type="button"
              onClick={onDownloadJson}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 sm:text-sm cursor-pointer"
            >
              <FileDown className="size-3.5" />
              다운로드
            </button>
            <button
              type="button"
              onClick={onDownloadPng}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-950 px-3 py-2.5 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 sm:text-sm cursor-pointer"
            >
              <ImageDown className="size-3.5" />
              이미지 저장
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
