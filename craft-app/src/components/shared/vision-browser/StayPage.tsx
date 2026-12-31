import { Search } from 'lucide-react'
import { useRef, useState } from 'react'
import type { DateRange } from 'react-day-picker'

import { Calendar } from '@/components/ui/calendar'
import { NumberStepper } from '@/components/ui/number-stepper'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useVisionBrowser } from '@/components/ui/vision-browser'

import { MAX_GUESTS, STAY_ROOMS } from './stay.data'
import { StayCard } from './StayCard'
import { StayMap } from './StayMap'

const FIELD =
  'group flex flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900'
const FIELD_NAME = 'text-sm font-medium text-neutral-800'
const FIELD_VALUE =
  'mt-1.5 w-full border-b border-neutral-300 pb-1 text-sm text-neutral-500 transition-colors group-hover:border-neutral-900'

const day = new Intl.DateTimeFormat('en', { month: 'short', day: '2-digit' })

/** The list of rooms with the booking bar on top. What is typed into the browser's bar filters it. */
export function StayPage() {
  const browser = useVisionBrowser()
  const list = useRef<HTMLDivElement>(null)
  const [guestCount, setGuestCount] = useState(1)
  const [dates, setDates] = useState<DateRange | undefined>({
    from: new Date(2027, 4, 6),
    to: new Date(2027, 4, 8),
  })

  const stay = dates?.from
    ? `${day.format(dates.from)} – ${dates.to ? day.format(dates.to) : '…'}`
    : 'Choose dates'
  const guests = guestCount === 1 ? '1 guest' : `${guestCount} guests`
  const found = STAY_ROOMS.filter(
    ({ name, district, street, sleeps }) =>
      sleeps >= guestCount &&
      `${name} ${district} ${street}`.toLowerCase().includes(browser.query.toLowerCase()),
  )

  const handleSearch = () => list.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const handleShowAll = () => {
    setGuestCount(1)
    browser.search('')
  }

  return (
    <div className="min-h-full bg-white text-neutral-900">
      <header className="sticky top-0 z-10 grid grid-cols-[1.2fr_1.3fr_1fr_auto] items-start gap-6 bg-white px-7 pt-6 pb-5 @max-lg:grid-cols-2 @max-lg:gap-x-4 @max-lg:gap-y-3 @max-lg:px-5 @max-lg:pt-5 @max-lg:pb-4">
        <p className="text-base/5 font-medium text-pretty @max-lg:col-span-2">
          Ready to book? Find your room in Belfort
        </p>
        <Popover>
          <PopoverTrigger className={FIELD}>
            <span className={FIELD_NAME}>Check In | Check Out</span>
            <span className={FIELD_VALUE}>{stay}</span>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="range"
              selected={dates}
              onSelect={setDates}
              defaultMonth={dates?.from}
              className="rounded-lg"
            />
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger className={FIELD}>
            <span className={FIELD_NAME}>Guests</span>
            <span className={FIELD_VALUE}>{guests}</span>
          </PopoverTrigger>
          <PopoverContent>
            <NumberStepper
              label="Guests"
              min={1}
              max={MAX_GUESTS}
              value={guestCount}
              onValueChange={setGuestCount}
              decrementLabel="One guest less"
              incrementLabel="One more guest"
            />
          </PopoverContent>
        </Popover>
        <button
          type="button"
          onClick={handleSearch}
          className="flex h-12 items-center justify-center gap-2 rounded-full bg-black px-8 text-sm font-semibold text-white transition-[background-color,scale] duration-150 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 active:scale-[0.98] @max-lg:col-span-2 @max-lg:h-10"
        >
          <Search className="size-4" strokeWidth={2.75} aria-hidden />
          Search
        </button>
      </header>
      <StayMap rooms={found} />
      <div ref={list} className="scroll-mt-28 px-7 pt-7 pb-10 @max-lg:px-5">
        <div className="grid grid-cols-3 gap-x-6 gap-y-10 @max-3xl:grid-cols-2 @max-lg:grid-cols-1">
          {found.map((room) => (
            <StayCard key={room.id} room={room} onOpen={() => browser.open(room.id)} />
          ))}
        </div>
        {found.length === 0 && (
          <div className="py-16 text-center text-sm text-neutral-600">
            <p>
              No room matches “{browser.query}” for {guests}.
            </p>
            <button
              type="button"
              onClick={handleShowAll}
              className="mt-3 font-medium text-neutral-900 underline underline-offset-4"
            >
              Show all rooms
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
