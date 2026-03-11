declare module 'vanillajs-datepicker' {
  export class Datepicker {
    constructor(element: HTMLElement, options?: DatepickerOptions)
    show(): void
    hide(): void
    destroy(): void
    getDate(format?: string): Date | string | undefined
    setDate(date: Date | string | number | null | undefined): void
    update(options?: DatepickerOptions): void
    refresh(): void
  }

  export interface DatepickerOptions {
    autohide?: boolean
    beforeShowDay?: (date: Date) => string | boolean | { enabled?: boolean; content?: string; classes?: string }
    beforeShowDecade?: (date: Date) => string | boolean
    beforeShowMonth?: (date: Date) => string | boolean
    beforeShowYear?: (date: Date) => string | boolean
    buttonClass?: string
    calendarWeeks?: boolean
    clearBtn?: boolean
    container?: HTMLElement | string
    dateDelimiter?: string
    datesDisabled?: (Date | string | number)[]
    daysOfWeekDisabled?: number[]
    daysOfWeekHighlighted?: number[]
    defaultViewDate?: Date | string | number
    disableTouchKeyboard?: boolean
    format?: string
    language?: string
    maxDate?: Date | string | number
    maxNumberOfDates?: number
    maxView?: number
    minDate?: Date | string | number
    nextArrow?: string
    orientation?: string
    pickLevel?: number
    prevArrow?: string
    showDaysOfWeek?: boolean
    showOnClick?: boolean
    showOnFocus?: boolean
    startView?: number
    title?: string
    todayBtn?: boolean
    todayBtnMode?: number
    todayHighlight?: boolean
    updateOnBlur?: boolean
    weekStart?: number
  }
}

declare module 'vanillajs-datepicker/locales/ko' {
  // Korean locale registration
}
