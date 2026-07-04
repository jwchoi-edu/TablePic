import {
  Building2,
  CalendarDays,
  Check,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import { Fragment, type RefObject, useState } from 'react'
import {
  DAY_LABELS,
  DAY_ORDER,
  DEFAULT_CELL_COLOR,
  type ScheduleData,
  TIME_SLOT_LABELS,
  TIME_SLOT_ORDER,
  type TimetableData,
} from '../lib/timetable'

interface TimetablePreviewProps {
  timetable: TimetableData
  previewRef: RefObject<HTMLDivElement | null>
  onCellSave: (cellKey: CellKey, cellValue: CellEditValue) => void
  onCellDelete: (cellKey: CellKey) => void
}

type CellKey = `${string}-${string}`

type CellDraft = {
  subject: string
  instructor: string
  time: string
  classroom: string
  color: string
}

export type CellEditValue = CellDraft

const EMPTY_CELL_DRAFT: CellDraft = {
  subject: '',
  instructor: '',
  time: '',
  classroom: '',
  color: DEFAULT_CELL_COLOR,
}

function previewKey(day: string, timeSlot: string) {
  return `${day}-${timeSlot}`
}

function isBlankCellDraft(draft: CellDraft) {
  return (
    draft.subject.trim() === '' &&
    draft.instructor.trim() === '' &&
    draft.time.trim() === '' &&
    draft.classroom.trim() === '' &&
    draft.color.toLowerCase() === DEFAULT_CELL_COLOR
  )
}

function isValidHexColor(value: string) {
  return /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(value.trim())
}

function toCellDraft(
  data?: Pick<
    ScheduleData,
    'subject' | 'instructor' | 'time' | 'classroom' | 'color'
  >,
): CellDraft {
  if (!data) {
    return EMPTY_CELL_DRAFT
  }

  return {
    subject: data.subject,
    instructor: data.instructor,
    time: data.time,
    classroom: data.classroom,
    color: data.color,
  }
}

function hasContent(value: string) {
  return value.trim().length > 0
}

// 명시적인 타입 단언으로 린트 에러 방지
function DetailRow({
  icon: Icon,
  value,
  textColor,
  iconColor,
}: {
  icon: typeof UserRound
  value: string
  textColor: string
  iconColor: string
}) {
  return (
    <p
      className="w-full inline-flex min-w-0 items-center gap-1.5 text-[10px] font-medium leading-snug text-${textColor} sm:text-[11px]"
      style={{ color: textColor }}
    >
      <Icon className="size-3.5 shrink-0" style={{ color: iconColor }} />
      <span className="min-w-0 ">{value}</span>
    </p>
  )
}

function isLight(color: string) {
  const normalizedColor = color.replace('#', '')
  const red = Number.parseInt(normalizedColor.slice(0, 2), 16)
  const green = Number.parseInt(normalizedColor.slice(2, 4), 16)
  const blue = Number.parseInt(normalizedColor.slice(4, 6), 16)
  return (0.299 * red + 0.587 * green + 0.114 * blue) / 255 > 0.72
}

function getReadableTitleColor(color: string) {
  return isLight(color) ? '#020618' : '#f8fafc' // slate-950 / slate-50
}

function getReadableDetailColor(color: string) {
  return isLight(color) ? '#314158' : '#e2e8f0' // slate-700 / slate-200
}

function getReadableIconColor(color: string) {
  return isLight(color) ? '#62748e' : '#90a1b9' // slate-500 / slate-400
}

function getSafeColor(color: string) {
  return isValidHexColor(color) ? color : DEFAULT_CELL_COLOR
}

function createScheduleLookup(schedule: TimetableData['schedule']) {
  const lookup = new Map<string, ScheduleData>()

  for (const entry of schedule) {
    lookup.set(previewKey(entry.day_of_week, entry.time_slot), entry.data)
  }

  return lookup
}

function TimetableCell({
  data,
  cellKey,
  isEditing,
  draft,
  onChangeDraft,
  onDoubleClick,
  onCancelEdit,
  onSaveEdit,
  onDeleteEdit,
}: {
  data?: CellDraft
  cellKey: CellKey
  isEditing: boolean
  draft: CellDraft
  onChangeDraft: (nextDraft: CellDraft) => void
  onDoubleClick: () => void
  onCancelEdit: () => void
  onSaveEdit: () => void
  onDeleteEdit: () => void
}) {
  // 1. 빈 슬롯: bg-white/35 제거 -> 100% Solid Color인 bg-[#fcfdfe] (미세한 밝은 회색 섞인 흰색) 적용
  if (!data && !isEditing) {
    return (
      <div
        className="h-full min-h-0 rounded-2xl border border-dashed border-slate-200/80 bg-[#fcfdfe] p-2 sm:p-2.5 transition-colors hover:bg-slate-100/50 hover:shadow-[0_16px_32px_rgba(15,23,42,0.08)] cursor-pointer"
        onDoubleClick={onDoubleClick}
        role="button"
        tabIndex={0}
      />
    )
  }

  const displayData = data ?? draft
  const safeColor = getSafeColor(displayData.color)

  return (
    <div
      key={cellKey}
      onDoubleClick={onDoubleClick}
      role="button"
      tabIndex={0}
      className="h-full min-h-0 overflow-hidden rounded-2xl border p-2 shadow-[0_12px_24px_rgba(15,23,42,0.05)] sm:p-2.5 transition-colors hover:shadow-[0_16px_32px_rgba(15,23,42,0.08)] cursor-pointer"
      style={{
        backgroundColor: safeColor,
        borderColor: safeColor,
      }}
    >
      {isEditing ? (
        // 2. 셀 편집 모달 내부: bg-white/92 제거 -> 완전한 흰색 보증을 위해 bg-[#f8fafc] (오프화이트) 계열 Solid로 매핑
        <div className="flex h-full min-h-0 flex-col gap-1 rounded-xl bg-[#f8fafc] p-2 shadow-inner">
          <input
            value={draft.subject}
            onChange={(event) =>
              onChangeDraft({ ...draft, subject: event.target.value })
            }
            placeholder="과목명"
            className="w-full border-0 bg-transparent p-0 text-sm font-extrabold leading-tight text-slate-950 outline-none placeholder:text-slate-400 sm:text-[15px]"
          />
          <input
            value={draft.instructor}
            onChange={(event) =>
              onChangeDraft({ ...draft, instructor: event.target.value })
            }
            placeholder="강사명"
            className="w-full border-0 bg-transparent p-0 text-[10px] font-medium leading-snug text-slate-700 outline-none placeholder:text-slate-400 sm:text-[11px]"
          />
          <input
            value={draft.time}
            onChange={(event) =>
              onChangeDraft({ ...draft, time: event.target.value })
            }
            placeholder="시간"
            className="w-full border-0 bg-transparent p-0 text-[10px] font-medium leading-snug text-slate-700 outline-none placeholder:text-slate-400 sm:text-[11px]"
          />
          <input
            value={draft.classroom}
            onChange={(event) =>
              onChangeDraft({ ...draft, classroom: event.target.value })
            }
            placeholder="강의실"
            className="w-full border-0 bg-transparent p-0 text-[10px] font-medium leading-snug text-slate-700 outline-none placeholder:text-slate-400 sm:text-[11px]"
          />

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[10px] font-medium text-slate-600 sm:text-[11px]">
            <input
              type="text"
              inputMode="text"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={draft.color}
              onChange={(event) =>
                onChangeDraft({ ...draft, color: event.target.value })
              }
              placeholder="#E2E8F0"
              className="min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[10px] text-slate-700 outline-none placeholder:text-slate-400 sm:text-[11px]"
            />
            <input
              type="color"
              value={safeColor}
              onChange={(event) =>
                onChangeDraft({ ...draft, color: event.target.value })
              }
              className="h-6 w-9 shrink-0 cursor-pointer bg-transparent p-0"
              aria-label="셀 색상 선택"
            />
          </div>

          <div className="mt-auto flex items-center justify-end gap-1.5 pt-1 text-[10px] font-medium sm:text-[11px]">
            <button
              type="button"
              onClick={onCancelEdit}
              aria-label="편집 취소"
              className="inline-flex size-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
            >
              <X className="size-4" />
            </button>
            <button
              type="button"
              onClick={onDeleteEdit}
              aria-label="셀 삭제"
              className="inline-flex size-8 items-center justify-center rounded-full text-rose-600 transition hover:bg-rose-100 hover:text-rose-700"
            >
              <Trash2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={onSaveEdit}
              aria-label="편집 저장"
              className="inline-flex size-8 items-center justify-center rounded-full bg-slate-950 text-white transition hover:bg-slate-800"
            >
              <Check className="size-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex h-full min-h-0 flex-col justify-between gap-1.5">
          <div className="min-h-0 space-y-1 sm:space-y-1.5">
            <div className="min-w-0">
              <p
                className="wrap-break-word text-sm font-extrabold leading-tight sm:text-[15px] lg:text-base"
                style={{ color: getReadableTitleColor(safeColor) }}
              >
                {displayData.subject}
              </p>
            </div>

            {hasContent(displayData.instructor) ? (
              <DetailRow
                icon={UserRound}
                value={displayData.instructor}
                textColor={getReadableDetailColor(safeColor)}
                iconColor={getReadableIconColor(safeColor)}
              />
            ) : null}

            {hasContent(displayData.time) ? (
              <DetailRow
                icon={CalendarDays}
                value={displayData.time}
                textColor={getReadableDetailColor(safeColor)}
                iconColor={getReadableIconColor(safeColor)}
              />
            ) : null}

            {hasContent(displayData.classroom) ? (
              <DetailRow
                icon={Building2}
                value={displayData.classroom}
                textColor={getReadableDetailColor(safeColor)}
                iconColor={getReadableIconColor(safeColor)}
              />
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

export function TimetablePreview({
  timetable,
  previewRef,
  onCellSave,
  onCellDelete,
}: TimetablePreviewProps) {
  const lookup = createScheduleLookup(timetable.schedule)
  const [editingCellKey, setEditingCellKey] = useState<CellKey | null>(null)
  const [cellOverrides, setCellOverrides] = useState<
    Partial<Record<CellKey, CellDraft>>
  >({})

  const currentDraft =
    editingCellKey === null
      ? EMPTY_CELL_DRAFT
      : (cellOverrides[editingCellKey] ?? EMPTY_CELL_DRAFT)

  const handleBeginEdit = (cellKey: CellKey, data?: CellDraft) => {
    setEditingCellKey(cellKey)
    setCellOverrides((currentOverrides) => ({
      ...currentOverrides,
      [cellKey]: currentOverrides[cellKey] ?? toCellDraft(data),
    }))
  }

  const handleSaveEdit = () => {
    if (editingCellKey === null) {
      return
    }

    onCellSave(editingCellKey, currentDraft)

    setCellOverrides((currentOverrides) => {
      if (isBlankCellDraft(currentDraft)) {
        const nextOverrides = { ...currentOverrides }

        delete nextOverrides[editingCellKey]

        return nextOverrides
      }

      return {
        ...currentOverrides,
        [editingCellKey]: currentDraft,
      }
    })

    setEditingCellKey(null)
  }

  const handleCancelEdit = () => {
    setEditingCellKey(null)
  }

  const handleDeleteEdit = () => {
    if (editingCellKey === null) {
      return
    }

    onCellDelete(editingCellKey)
    setEditingCellKey(null)
    setCellOverrides((currentOverrides) => {
      const nextOverrides = { ...currentOverrides }

      delete nextOverrides[editingCellKey]

      return nextOverrides
    })
  }

  return (
    <section className="flex h-full min-h-0 items-center justify-center">
      <div
        ref={previewRef}
        // 3. 메인 백그라운드: border-white/10 및 bg-slate-50/95 제거 -> 완벽히 불투명한 bg-[#f4f6f9] 및 실선 경계 처리
        className="flex h-full w-full min-h-0 flex-col rounded-2xl border border-slate-200 bg-[#f4f6f9] p-2 text-slate-900 shadow-[0_24px_48px_rgba(15,23,42,0.14)] sm:p-2.5 lg:p-3"
      >
        <div className="grid h-full min-h-0 gap-1.5 sm:gap-2 grid-cols-[42px_repeat(7,minmax(0,1fr))] grid-rows-[28px_repeat(3,minmax(0,1fr))] sm:grid-cols-[48px_repeat(7,minmax(0,1fr))] sm:grid-rows-[32px_repeat(3,minmax(0,1fr))] lg:grid-cols-[56px_repeat(7,minmax(0,1fr))] lg:grid-rows-[36px_repeat(3,minmax(0,1fr))]">
          {/* 4. 좌상단 빈 칸: bg-white/70 제거 -> 순수 흰색 bg-white 지정 */}
          <div className="rounded-xl border border-dashed border-slate-200/80 bg-white" />

          {/* 5. 요일 레이블: bg-white/85 제거 -> 순수 흰색 bg-white 지정 */}
          {DAY_ORDER.map((day) => (
            <div
              key={day}
              className="flex items-center justify-center rounded-xl border border-slate-200/80 bg-white text-[9px] font-semibold text-slate-700 shadow-sm sm:text-[10px] lg:text-xs"
            >
              {DAY_LABELS[day]}
            </div>
          ))}

          {/* 6. 시간대 레이블: bg-white/85 제거 -> 순수 흰색 bg-white 지정 */}
          {TIME_SLOT_ORDER.map((timeSlot) => (
            <Fragment key={timeSlot}>
              <div
                key={`${timeSlot}-label`}
                className="flex items-center justify-center rounded-xl border border-slate-200/80 bg-white px-1.5 text-[10px] font-semibold text-slate-700 shadow-sm sm:text-[11px]"
              >
                {TIME_SLOT_LABELS[timeSlot]}
              </div>

              {DAY_ORDER.map((day) => {
                const cellKey = previewKey(day, timeSlot) as CellKey
                const overrideData = cellOverrides[cellKey]
                const cellData =
                  overrideData !== undefined
                    ? isBlankCellDraft(overrideData)
                      ? undefined
                      : overrideData
                    : lookup.get(cellKey)
                const isEditing = editingCellKey === cellKey

                return (
                  <TimetableCell
                    key={cellKey}
                    data={cellData}
                    cellKey={cellKey}
                    isEditing={isEditing}
                    draft={isEditing ? currentDraft : EMPTY_CELL_DRAFT}
                    onChangeDraft={(nextDraft) => {
                      if (editingCellKey !== cellKey) {
                        return
                      }

                      setCellOverrides((currentOverrides) => ({
                        ...currentOverrides,
                        [cellKey]: nextDraft,
                      }))
                    }}
                    onDoubleClick={() => handleBeginEdit(cellKey, cellData)}
                    onCancelEdit={handleCancelEdit}
                    onSaveEdit={handleSaveEdit}
                    onDeleteEdit={handleDeleteEdit}
                  />
                )
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
