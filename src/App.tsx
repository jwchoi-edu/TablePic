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
        cellValue.subject.trim().length > 0 ||
        cellValue.instructor.trim().length > 0 ||
        cellValue.time.trim().length > 0 ||
        cellValue.classroom.trim().length > 0

      if (nextHasContent) {
        const currentEntry = currentTimetable.schedule.find(
          (entry) =>
            entry.day_of_week === dayOfWeek && entry.time_slot === timeSlot,
        )

        nextSchedule.push({
          day_of_week: dayOfWeek,
          time_slot: timeSlot,
          data: {
            subject: cellValue.subject.trim(),
            instructor: cellValue.instructor.trim(),
            classroom: cellValue.classroom.trim(),
            academy: currentEntry?.data.academy ?? '',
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
    </main>
  )
}

export default App
