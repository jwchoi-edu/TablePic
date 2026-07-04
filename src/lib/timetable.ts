export type DayOfWeek = 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'

export type TimeSlot = 'morning' | 'afternoon' | 'evening'

export interface ScheduleData {
  subject: string
  instructor: string
  classroom: string
  academy: string
  time: string
  color: string
}

export const DEFAULT_CELL_COLOR = '#e2e8f0'

export interface ScheduleEntry {
  day_of_week: DayOfWeek
  time_slot: TimeSlot
  data: ScheduleData
}

export interface TimetableData {
  title: string
  schedule: ScheduleEntry[]
}

export const DAY_ORDER: DayOfWeek[] = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
]

export const DAY_LABELS: Record<DayOfWeek, string> = {
  Sun: '일',
  Mon: '월',
  Tue: '화',
  Wed: '수',
  Thu: '목',
  Fri: '금',
  Sat: '토',
}

export const TIME_SLOT_ORDER: TimeSlot[] = ['morning', 'afternoon', 'evening']

export const TIME_SLOT_LABELS: Record<TimeSlot, string> = {
  morning: '오전',
  afternoon: '오후',
  evening: '저녁',
}

export const DEFAULT_TIMETABLE_DATA: TimetableData = {
  title: '주간 시간표',
  schedule: [
    {
      day_of_week: 'Mon',
      time_slot: 'morning',
      data: {
        subject: '알고리즘 정복',
        instructor: '이코딩 멘토',
        classroom: 'A강의실',
        academy: '탑코딩학원',
        time: '09:00 ~ 12:00',
        color: '#dbeafe',
      },
    },
    {
      day_of_week: 'Fri',
      time_slot: 'evening',
      data: {
        subject: '리액트 실무 프로그래밍',
        instructor: '박개발 교수',
        classroom: '102호',
        academy: 'IT 캠퍼스',
        time: '19:00 ~ 22:00',
        color: '#dcfce7',
      },
    },
  ],
}

export const DEFAULT_TIMETABLE_TEXT = JSON.stringify(
  DEFAULT_TIMETABLE_DATA,
  null,
  2,
)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readStringField(record: Record<string, unknown>, key: string) {
  const value = record[key]

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Missing or invalid string field: ${key}`)
  }

  return value.trim()
}

function readLooseStringField(record: Record<string, unknown>, key: string) {
  const value = record[key]

  if (typeof value !== 'string') {
    throw new Error(`Missing or invalid string field: ${key}`)
  }

  return value.trim()
}

function readOptionalStringField(record: Record<string, unknown>, key: string) {
  const value = record[key]

  if (typeof value !== 'string') {
    throw new Error(`Missing or invalid string field: ${key}`)
  }

  return value.trim()
}

function readOptionalColorField(record: Record<string, unknown>, key: string) {
  const value = record[key]

  if (typeof value !== 'string' || value.trim().length === 0) {
    return DEFAULT_CELL_COLOR
  }

  return value.trim()
}

function isDayOfWeek(value: string): value is DayOfWeek {
  return DAY_ORDER.includes(value as DayOfWeek)
}

function isTimeSlot(value: string): value is TimeSlot {
  return TIME_SLOT_ORDER.includes(value as TimeSlot)
}

export function parseTimetableText(text: string): TimetableData {
  const parsedValue: unknown = JSON.parse(text)

  if (!isRecord(parsedValue)) {
    throw new Error('Timetable JSON must be an object.')
  }

  const scheduleValue = parsedValue.schedule

  if (!Array.isArray(scheduleValue)) {
    throw new Error('schedule must be an array.')
  }

  const schedule = scheduleValue.map((entryValue, index) => {
    if (!isRecord(entryValue)) {
      throw new Error(`schedule[${index}] must be an object.`)
    }

    const dayOfWeek = readStringField(entryValue, 'day_of_week')
    const timeSlot = readStringField(entryValue, 'time_slot')

    if (!isDayOfWeek(dayOfWeek)) {
      throw new Error(`schedule[${index}].day_of_week is invalid.`)
    }

    if (!isTimeSlot(timeSlot)) {
      throw new Error(`schedule[${index}].time_slot is invalid.`)
    }

    const dataValue = entryValue.data

    if (!isRecord(dataValue)) {
      throw new Error(`schedule[${index}].data must be an object.`)
    }

    return {
      day_of_week: dayOfWeek,
      time_slot: timeSlot,
      data: {
        subject: readLooseStringField(dataValue, 'subject'),
        instructor: readLooseStringField(dataValue, 'instructor'),
        classroom: readLooseStringField(dataValue, 'classroom'),
        academy: readOptionalStringField(dataValue, 'academy'),
        time: readLooseStringField(dataValue, 'time'),
        color: readOptionalColorField(dataValue, 'color'),
      },
    }
  })

  const titleValue = parsedValue.title

  let title = ''

  if (typeof titleValue === 'string') {
    title = titleValue.trim()
  }

  return {
    title,
    schedule,
  }
}
