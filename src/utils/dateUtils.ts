export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatHeaderDate(date: Date = new Date()): string {
  const weekday = DAYS_LONG[date.getDay()];
  const month = MONTHS_SHORT[date.getMonth()];
  const dayNum = date.getDate();
  return `${weekday}, ${month} ${dayNum}`;
}

export interface DayInfo {
  dateStr: string;
  dayNum: number;
  dayName: string;
  isCompleted: boolean;
  isToday: boolean;
}

export function getPast7Days(completedDates: string[]): DayInfo[] {
  const datesSet = new Set(completedDates);
  const todayStr = getLocalDateString(new Date());
  const list: DayInfo[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = getLocalDateString(d);
    list.push({
      dateStr,
      dayNum: d.getDate(),
      dayName: DAYS_SHORT[d.getDay()],
      isCompleted: datesSet.has(dateStr),
      isToday: dateStr === todayStr,
    });
  }

  return list;
}

export function formatCreatedDate(dateStr: string): string {
  const date = new Date(dateStr);
  const month = MONTHS_SHORT[date.getMonth()];
  const dayNum = date.getDate();
  const year = date.getFullYear();
  return `${month} ${dayNum}, ${year}`;
}

export function formatMonthDay(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  const month = MONTHS_SHORT[date.getMonth()];
  const dayNum = date.getDate();
  return `${month} ${dayNum}`;
}
