import { toPng } from 'html-to-image'
import { useEffect, useRef, useState } from 'react'
import { JsonEditorPanel } from './components/JsonEditorPanel'
import {
  type CellEditValue,
  TimetablePreview,
} from './components/TimetablePreview'
import { buildSafeFileName, downloadBlob } from './lib/download'
import {
  type DayOfWeek,
  DEFAULT_TIMETABLE_DATA,
  DEFAULT_TIMETABLE_TEXT,
  parseTimetableText,
  type TimeSlot,
  type TimetableData,
} from './lib/timetable'

const parseCellKey = (cellKey: string) => {
  const [dayOfWeek, timeSlot] = cellKey.split('-')

  return {
    dayOfWeek: dayOfWeek as DayOfWeek,
    timeSlot: timeSlot as TimeSlot,
  }
}

const buildTimetableText = (timetable: TimetableData) => {
  return JSON.stringify(timetable, null, 2)
}

const buildTimetableDownloadBaseName = (timetable: TimetableData) => {
  return buildSafeFileName(timetable.title, 'timetable')
}

function App() {
  const [editorText, setEditorText] = useState(DEFAULT_TIMETABLE_TEXT)
  const [timetable, setTimetable] = useState<TimetableData>(
    DEFAULT_TIMETABLE_DATA,
  )
  const [hasError, setHasError] = useState(false)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const previewRef = useRef<HTMLDivElement | null>(null)

  const toggleEditor = () => {
    setIsEditorOpen((current) => !current)
  }

  const applyTimetableText = (nextText: string) => {
    setEditorText(nextText)

    try {
      const parsedTimetable = parseTimetableText(nextText)

      setTimetable(parsedTimetable)
      setHasError(false)
    } catch {
      setHasError(true)
    }
  }

  const handleDownloadJson = () => {
    const jsonBlob = new Blob([editorText], {
      type: 'application/json;charset=utf-8',
    })

    downloadBlob(jsonBlob, `${buildTimetableDownloadBaseName(timetable)}.json`)
  }

  const handleDownloadPng = async () => {
    const previewElement = previewRef.current

    if (!previewElement) return

    const pngDataUrl = await toPng(previewElement, {
      cacheBust: true,
      pixelRatio: 4,
    })

    const response = await fetch(pngDataUrl)
    const pngBlob = await response.blob()

    downloadBlob(pngBlob, `${buildTimetableDownloadBaseName(timetable)}.png`)
  }

  const handleCellSave = (cellKey: string, cellValue: CellEditValue) => {
    const { dayOfWeek, timeSlot } = parseCellKey(cellKey)
    let nextTimetable: TimetableData | null = null

    setTimetable((currentTimetable) => {
      const nextSchedule = currentTimetable.schedule.filter(
        (entry) =>
          !(entry.day_of_week === dayOfWeek && entry.time_slot === timeSlot),
      )

      const nextHasContent =
        cellValue.title.trim().length > 0 ||
        cellValue.instructor.trim().length > 0 ||
        cellValue.time.trim().length > 0 ||
        cellValue.classroom.trim().length > 0

      if (nextHasContent) {
        nextSchedule.push({
          day_of_week: dayOfWeek,
          time_slot: timeSlot,
          data: {
            title: cellValue.title.trim(),
            instructor: cellValue.instructor.trim(),
            classroom: cellValue.classroom.trim(),
            time: cellValue.time.trim(),
            color: cellValue.color,
          },
        })
      }

      const updatedTimetable = {
        ...currentTimetable,
        schedule: nextSchedule,
      }

      nextTimetable = updatedTimetable

      return updatedTimetable
    })

    if (nextTimetable !== null) setEditorText(buildTimetableText(nextTimetable))

    setHasError(false)
  }

  const handleCellDelete = (cellKey: string) => {
    const { dayOfWeek, timeSlot } = parseCellKey(cellKey)

    setTimetable((currentTimetable) => {
      const nextSchedule = currentTimetable.schedule.filter(
        (entry) =>
          !(entry.day_of_week === dayOfWeek && entry.time_slot === timeSlot),
      )

      const nextTimetable = {
        ...currentTimetable,
        schedule: nextSchedule,
      }

      setEditorText(buildTimetableText(nextTimetable))

      return nextTimetable
    })

    setHasError(false)
  }

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  return (
    <main className="relative h-svh overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_32%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_28%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-[calc(100svh-2rem)] max-w-6xl items-center justify-center">
        <div className="h-full w-full min-h-0">
          <TimetablePreview
            timetable={timetable}
            previewRef={previewRef}
            onCellSave={handleCellSave}
            onCellDelete={handleCellDelete}
          />
        </div>
      </div>

      <JsonEditorPanel
        editorText={editorText}
        hasError={hasError}
        isOpen={isEditorOpen}
        onToggle={toggleEditor}
        onEditorTextChange={applyTimetableText}
        onJsonFileLoaded={applyTimetableText}
        onDownloadJson={handleDownloadJson}
        onDownloadPng={handleDownloadPng}
      />

      <a
        href="https://github.com/jwchoi-edu/TablePic"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-6 right-6 z-0 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-800 shadow-lg transition-all duration-200 hover:scale-110 hover:text-black hover:shadow-xl border border-slate-100"
        aria-label="GitHub Repository"
      >
        <svg
          className="w-6 h-6"
          fill="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
        </svg>
      </a>
    </main>
  )
}

export default App
