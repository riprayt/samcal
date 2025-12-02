import React from 'react';
import { getDaysInMonth, getFirstDayOfMonth, formatDateKey } from '../../utils';

const MonthView = ({ currentDate, events, onDateClick, onEventClick, onContextMenu }) => {
  const daysInM = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  let startDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 shrink-0">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (<div key={d} className="py-2 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">{d}</div>))}</div>
      <div className="flex-1 grid grid-cols-7 grid-rows-6">
         {[...Array(startDay)].map((_,i) => <div key={`empty-${i}`} className="border-b border-r border-gray-100 dark:border-gray-700/50 bg-gray-50/30 dark:bg-gray-900/30"/>)}
         {[...Array(daysInM)].map((_, i) => {
           const d = i + 1;
           const dKey = formatDateKey(new Date(currentDate.getFullYear(), currentDate.getMonth(), d));
           const isToday = dKey === formatDateKey(new Date());
           const dayEvents = events.filter(e => e.startDate <= dKey && e.endDate >= dKey).sort((a,b) => a.startTime.localeCompare(b.startTime));
           return (
             <div key={d} onClick={() => onDateClick(dKey)} className={`border-b border-r border-gray-100 dark:border-gray-700 p-1 flex flex-col cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors relative min-h-[60px] md:min-h-[100px] ${isToday ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
               <div className="flex justify-center mb-1"><span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-400'}`}>{d}</span></div>
               <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                  {dayEvents.slice(0, 3).map(ev => (
                    <div key={ev.id} onContextMenu={(e) => onContextMenu(e, ev)} onClick={(e) => { e.stopPropagation(); onEventClick(ev); }} className={`text-[10px] px-1.5 py-0.5 rounded truncate font-medium border-l-2 cursor-pointer shadow-sm ${ev.color?.bgLight || 'bg-blue-100'} ${ev.color?.text || 'text-blue-800'} ${ev.color?.border || 'border-blue-500'} dark:bg-opacity-20`}>
                       {!ev.isAllDay && (ev.time || ev.startTime)} {ev.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && <div className="text-[10px] text-gray-400 text-center">+ {dayEvents.length - 3}</div>}
               </div>
             </div>
           )
         })}
      </div>
    </div>
  );
};

export default MonthView;
