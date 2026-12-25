import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ArrowRight, RotateCcw } from 'lucide-react';
import { CalendarEntry, Course, Staff } from '../types';

interface CalendarViewProps {
  courses: Course[];
  staffList: Staff[];
  entries: CalendarEntry[];
  onSelectCourseDate: (date: string, courseId: string, staffId?: string) => void;
}

const WEEKDAY_HEADERS = ['日', '月', '火', '水', '木', '金', '土'];

export function CalendarView({
  courses,
  staffList,
  entries,
  onSelectCourseDate,
}: CalendarViewProps) {
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');

  // 2027年1月のカレンダーグリッド生成（日曜始まり、31日まで）
  const calendarCells = useMemo(() => {
    const year = 2027;
    const month = 0; // January
    const firstDay = new Date(year, month, 1).getDay(); // 5 (Friday)
    const daysInMonth = new Date(year, month + 1, 0).getDate(); // 31

    const cells: Array<{
      dateStr: string | null;
      dayNum: number | null;
      dayOfWeek: number;
    }> = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ dateStr: null, dayNum: null, dayOfWeek: i % 7 });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-01-${String(d).padStart(2, '0')}`;
      const dow = new Date(year, month, d).getDay();
      cells.push({ dateStr, dayNum: d, dayOfWeek: dow });
    }
    while (cells.length % 7 !== 0) {
      cells.push({
        dateStr: null,
        dayNum: null,
        dayOfWeek: cells.length % 7,
      });
    }
    return cells;
  }, []);

  const entriesByDate = useMemo(() => {
    const map = new Map<string, CalendarEntry[]>();
    entries.forEach((entry) => {
      if (
        selectedCourseFilter !== 'all' &&
        entry.type === 'course' &&
        entry.courseId !== selectedCourseFilter
      ) {
        return;
      }
      const list = map.get(entry.date) ?? [];
      list.push(entry);
      map.set(entry.date, list);
    });
    return map;
  }, [entries, selectedCourseFilter]);

  const monthCourseCount = useMemo(
    () =>
      entries.filter(
        (e) =>
          e.type === 'course' &&
          (selectedCourseFilter === 'all' || e.courseId === selectedCourseFilter),
      ).length,
    [entries, selectedCourseFilter],
  );

  const monthEventCount = useMemo(
    () => entries.filter((e) => e.type === 'event').length,
    [entries],
  );

  const getCourse = (id?: string) => courses.find((c) => c.id === id);
  const getStaffName = (id?: string) =>
    staffList.find((s) => s.id === id)?.name.split(' ')[0] ?? '';

  return (
    <div className="space-y-6">
      {/* Page heading & quick summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DCE3DF]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A2822]">
            2027年1月 月間ルートカレンダー
          </h1>
          <p className="mt-1.5 text-[14px] text-[#506058]">
            日付マス内のコースカードをクリックすると、その日の「配送ルート作成・マップ」画面へ移動します。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[13px] text-[#43544C] tabular-nums">
          <span>
            配送コース予定：<strong className="text-[#1A2822] text-[15px]">{monthCourseCount}</strong>件
          </span>
          <span className="text-[#C5CFC9]" aria-hidden="true">|</span>
          <span>
            社内行事・作業：<strong className="text-[#1A2822] text-[15px]">{monthEventCount}</strong>件
          </span>
        </div>
      </div>

      {/* Course filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCourseFilter('all')}
            className={`min-h-[40px] px-4 rounded-lg text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1F6B4A] ${
              selectedCourseFilter === 'all'
                ? 'bg-[#1F6B4A] text-white'
                : 'bg-white border border-[#CED7D2] text-[#33443C] hover:bg-[#F1F5F3]'
            }`}
          >
            すべてのコース
          </button>
          {courses.map((course) => {
            const active = selectedCourseFilter === course.id;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelectedCourseFilter(course.id)}
                className={`min-h-[40px] px-3.5 rounded-lg text-[13px] transition-colors cursor-pointer whitespace-nowrap border focus-visible:outline-2 focus-visible:outline-[#1F6B4A] ${
                  active ? 'font-bold ring-2 ring-[#1F6B4A]/30' : 'hover:opacity-90'
                }`}
                style={{
                  backgroundColor: course.bgColor,
                  borderColor: active ? course.mapColor : course.borderColor,
                  color: course.textColor,
                }}
              >
                {course.shortName}
                <span className="ml-1.5 text-[12px] opacity-80">
                  （{course.ngLabel}）
                </span>
              </button>
            );
          })}
        </div>

        {selectedCourseFilter !== 'all' && (
          <button
            type="button"
            onClick={() => setSelectedCourseFilter('all')}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-lg text-[13px] text-[#4B5C54] hover:bg-[#E8ECEA] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            絞り込み解除
          </button>
        )}
      </div>

      {/* Calendar grid */}
      <div className="bg-white border border-[#D4DDD8] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[780px]">
            {/* Weekday headers */}
            <div className="grid grid-cols-7 border-b border-[#D4DDD8] bg-[#F2F5F3]">
              {WEEKDAY_HEADERS.map((wd, idx) => (
                <div
                  key={wd}
                  className={`py-3 text-center text-[13px] font-bold border-r last:border-r-0 border-[#E1E7E4] ${
                    idx === 0
                      ? 'text-[#A63A3A]'
                      : idx === 6
                        ? 'text-[#2B5A84]'
                        : 'text-[#314139]'
                  }`}
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7">
              {calendarCells.map((cell, idx) => {
                const isLastRow = idx >= calendarCells.length - 7;
                const dayEntries = cell.dateStr
                  ? (entriesByDate.get(cell.dateStr) ?? [])
                  : [];
                const isHoliday = dayEntries.some((e) => e.type === 'holiday');
                const isWeekend = cell.dayOfWeek === 0 || cell.dayOfWeek === 6;

                return (
                  <div
                    key={idx}
                    className={`min-h-[126px] p-2.5 border-r border-[#E3E9E6] ${
                      (idx + 1) % 7 === 0 ? 'border-r-0' : ''
                    } ${!isLastRow ? 'border-b border-[#E3E9E6]' : ''} ${
                      !cell.dateStr
                        ? 'bg-[#F8FAF9]'
                        : isHoliday
                          ? 'bg-[#FBF5F4]'
                          : isWeekend
                            ? 'bg-[#FAFBFB]'
                            : 'bg-white'
                    }`}
                  >
                    {cell.dayNum !== null && (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`text-[14px] font-bold tabular-nums ${
                              isHoliday || cell.dayOfWeek === 0
                                ? 'text-[#A63A3A]'
                                : cell.dayOfWeek === 6
                                  ? 'text-[#2B5A84]'
                                  : 'text-[#1F2E28]'
                            }`}
                          >
                            {cell.dayNum}
                          </span>
                          {isHoliday && (
                            <span className="text-[11px] font-bold text-[#A63A3A]">
                              休業
                            </span>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          {dayEntries.map((entry) => {
                            if (entry.type === 'holiday') {
                              return (
                                <div
                                  key={entry.id}
                                  className="text-[12px] text-[#9A3A3A] leading-snug py-1"
                                >
                                  {entry.title}
                                </div>
                              );
                            }

                            if (entry.type === 'event') {
                              return (
                                <div
                                  key={entry.id}
                                  className="rounded-md bg-[#F1F4F2] border border-[#DCE3DF] px-2 py-1.5 text-[12px] text-[#3B4B43] leading-snug"
                                >
                                  <div className="font-bold">{entry.title}</div>
                                  {entry.subText && (
                                    <div className="text-[11px] text-[#5B6B63] mt-0.5">
                                      {entry.subText}
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            const course = getCourse(entry.courseId);
                            if (!course || !cell.dateStr) return null;
                            const staffFirst = getStaffName(entry.staffId);

                            return (
                              <button
                                key={entry.id}
                                type="button"
                                onClick={() =>
                                  onSelectCourseDate(
                                    cell.dateStr!,
                                    course.id,
                                    entry.staffId,
                                  )
                                }
                                className="group w-full text-left rounded-md border px-2 py-2 transition-opacity hover:opacity-85 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1F6B4A]"
                                style={{
                                  backgroundColor: course.bgColor,
                                  borderColor: course.borderColor,
                                  color: course.textColor,
                                }}
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <span className="text-[12px] font-bold leading-snug">
                                    {course.shortName}
                                  </span>
                                  <ArrowRight
                                    className="h-3.5 w-3.5 shrink-0 mt-0.5 opacity-55 group-hover:opacity-100"
                                    aria-hidden="true"
                                  />
                                </div>
                                <div className="mt-0.5 text-[11px] leading-tight opacity-85">
                                  {entry.subText || course.ngLabel}
                                  {staffFirst ? ` · ${staffFirst}` : ''}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom explanatory legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-[13px] text-[#506058]">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-[#1F6B4A] shrink-0" aria-hidden="true" />
          <span>
            「×水」「×火水」は、そのコース内に定休日・NG曜日が設定されているお客様の目印です。
          </span>
        </div>
        <div className="text-[12px] text-[#66766E] whitespace-nowrap">
          例：2027年1月7日「幕張・市原」をクリック
        </div>
      </div>
    </div>
  );
}
