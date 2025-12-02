import React, { useState, useEffect, useRef, useMemo } from 'react';
import { getStartOfWeek, addDays, formatDateKey, timeToMinutes, minutesToTime } from '../../utils';
import { VIEW_MODES, hours } from '../../constants';

const WeekDayView = ({ 
  currentDate, events, viewMode, onEventClick, onDragSelectionEnd, onEventMove, onContextMenu 
}) => {
  const containerRef = useRef(null);
  const [createDrag, setCreateDrag] = useState({ active: false, startY: 0, currentY: 0, dayDate: null });
  const [moveDrag, setMoveDrag] = useState({ active: false, event: null, startY: 0, currentY: 0, startMinutes: 0, duration: 0 });
  const [hoveredDay, setHoveredDay] = useState(null);
  const [isDragging, setIsDragging] = useState(false); // Modal açılmasını engellemek için flag

  useEffect(() => {
    if (containerRef.current) {
      const now = new Date();
      const minutes = now.getHours() * 60 + now.getMinutes();
      containerRef.current.scrollTop = Math.max(0, minutes - 60);
    }
  }, []);

  const startOfView = viewMode === VIEW_MODES.WEEK ? getStartOfWeek(currentDate) : currentDate;
  const daysToShow = viewMode === VIEW_MODES.WEEK ? 7 : 1;
  const dayCols = useMemo(() => Array.from({length: daysToShow}, (_, i) => addDays(startOfView, i)), [startOfView, daysToShow]);
  const snapToGrid = (y) => Math.round(y / 15) * 15;

  const handleGridMouseDown = (e, dayDate) => {
    if (e.button !== 0 || moveDrag.active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetY = e.clientY - rect.top;
    const snappedY = snapToGrid(offsetY);
    setCreateDrag({ active: true, startY: snappedY, currentY: snappedY, dayDate: formatDateKey(dayDate) });
    setHoveredDay(formatDateKey(dayDate));
  };

  const handleEventMouseDown = (e, event) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    setIsDragging(false); // Reset flag
    const startMins = timeToMinutes(event.startTime);
    const endMins = timeToMinutes(event.endTime);
    setMoveDrag({
      active: true, event: event, startMinutes: startMins, duration: endMins - startMins, startY: e.clientY, currentY: e.clientY
    });
  };

  const handleContainerMouseMove = (e) => {
    if (createDrag.active) { /* ... */ }
    if (moveDrag.active) {
      if (Math.abs(e.clientY - moveDrag.startY) > 5) setIsDragging(true); // Küçük oynamalar sürükleme sayılmaz
      setMoveDrag(prev => ({ ...prev, currentY: e.clientY }));
    }
  };

  const handleGridMouseMove = (e) => {
    if (createDrag.active) {
      const rect = e.currentTarget.getBoundingClientRect();
      const offsetY = e.clientY - rect.top;
      setCreateDrag(prev => ({ ...prev, currentY: snapToGrid(offsetY) }));
    }
  };

  const handleMouseUp = () => {
    if (createDrag.active) {
      let startY = Math.min(createDrag.startY, createDrag.currentY);
      let endY = Math.max(createDrag.startY, createDrag.currentY);
      if (endY - startY < 15) endY = startY + 60;
      onDragSelectionEnd(createDrag.dayDate, minutesToTime(startY), minutesToTime(endY));
      setCreateDrag({ active: false, startY: 0, currentY: 0, dayDate: null });
    }
    if (moveDrag.active) {
      const deltaY = moveDrag.currentY - moveDrag.startY;
      const deltaMinutes = Math.round(deltaY / 15) * 15;
      const newStartMins = moveDrag.startMinutes + deltaMinutes;
      const newEndMins = newStartMins + moveDrag.duration;
      if (newStartMins >= 0 && newEndMins <= 1440) {
        const targetDate = hoveredDay || moveDrag.event.startDate;
        // Eğer hareket olmadıysa (sadece tıklandıysa) move işlemi yapma
        if (isDragging) {
           onEventMove(moveDrag.event, { startDate: targetDate, endDate: targetDate, startTime: minutesToTime(newStartMins), endTime: minutesToTime(newEndMins), date: targetDate });
        }
      }
      setMoveDrag({ active: false, event: null, startY: 0, currentY: 0, startMinutes: 0, duration: 0 });
      // Flag'i hemen resetleme, onClick event'i birazdan fire edecek
      setTimeout(() => setIsDragging(false), 100); 
    }
  };

  const [nowPercent, setNowPercent] = useState(0);
  useEffect(() => {
    const calc = () => { const now = new Date(); setNowPercent(((now.getHours() * 60 + now.getMinutes()) / 1440) * 100); };
    calc(); const int = setInterval(calc, 60000); return () => clearInterval(int);
  }, []);

  const allDayEvents = events.filter(e => e.isAllDay);
  const timeEvents = events.filter(e => !e.isAllDay);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 overflow-hidden select-none">
      <div className="flex border-b border-gray-200 dark:border-gray-700 shrink-0 bg-white dark:bg-gray-800 pr-[6px]">
        <div className="w-12 md:w-16 flex-shrink-0 border-r border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 pt-10 text-[10px] md:text-xs text-gray-400 text-center">
          All Day
        </div>
        <div className="flex-1 flex flex-col">
          <div className="flex">
            {dayCols.map(d => {
              const isToday = formatDateKey(d) === formatDateKey(new Date());
              return (
                <div key={d.toString()} className="flex-1 py-3 text-center border-r border-gray-100 dark:border-gray-700/50">
                  <div className={`text-[10px] md:text-xs font-semibold ${isToday ? 'text-blue-600' : 'text-gray-500 dark:text-gray-400'}`}>{d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</div>
                  <div className={`w-6 h-6 md:w-8 md:h-8 mx-auto mt-1 flex items-center justify-center rounded-full text-sm md:text-lg ${isToday ? 'bg-blue-600 text-white' : 'text-gray-800 dark:text-gray-200'}`}>{d.getDate()}</div>
                </div>
              );
            })}
          </div>
          <div className="flex border-t border-gray-100 dark:border-gray-700/50 min-h-[30px]">
             {dayCols.map(d => {
               const dKey = formatDateKey(d);
               const daysEvents = allDayEvents.filter(e => e.startDate <= dKey && e.endDate >= dKey);
               return (
                 <div key={`ad-${dKey}`} className="flex-1 border-r border-gray-100 dark:border-gray-700/50 p-1 space-y-1">
                   {daysEvents.map(ev => (
                     <div 
                       key={ev.id}
                       onClick={(e) => { e.stopPropagation(); onEventClick(ev); }}
                       onContextMenu={(e) => onContextMenu(e, ev)}
                       className={`text-[10px] md:text-xs px-1 md:px-2 py-0.5 md:py-1 rounded truncate cursor-pointer ${ev.color?.bgLight || 'bg-blue-100'} ${ev.color?.text || 'text-blue-700'}`}
                     >
                       {ev.title}
                     </div>
                   ))}
                 </div>
               );
             })}
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto relative custom-scrollbar" ref={containerRef} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onMouseMove={handleContainerMouseMove}>
        <div className="flex relative min-h-[1440px]" style={{ height: '1440px' }}>
          <div className="w-12 md:w-16 flex-shrink-0 border-r border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 select-none pt-2 z-30">
            {hours.map(h => (<div key={h} className="h-[60px] text-right pr-1 md:pr-2 text-[10px] md:text-xs text-gray-400 relative -top-3">{h !== 0 && `${h}:00`}</div>))}
          </div>
          <div className="flex-1 flex relative">
            <div className="absolute inset-0 z-0 pointer-events-none">{hours.map(h => (<div key={`line-${h}`} className="h-[60px] border-b border-gray-50 dark:border-gray-700/50 w-full"></div>))}</div>
            {/* KIRMIZI ÇİZGİ - Z-Index artırıldı (z-30) */}
            {dayCols.some(d => formatDateKey(d) === formatDateKey(new Date())) && (
              <div className="absolute w-full border-t-2 border-red-500 z-30 pointer-events-none opacity-80" style={{ top: `${nowPercent}%` }}>
                <div className="absolute -left-2 -top-1.5 w-3 h-3 bg-red-500 rounded-full"></div>
              </div>
            )}
            {dayCols.map((dayDate) => {
              const dKey = formatDateKey(dayDate);
              const dayEvents = timeEvents.filter(e => e.startDate <= dKey && e.endDate >= dKey);
              return (
                <div key={dKey} className={`flex-1 border-r border-gray-100 dark:border-gray-700 relative group ${hoveredDay === dKey && moveDrag.active ? 'bg-blue-50/20 dark:bg-blue-900/10' : ''}`} onMouseDown={(e) => handleGridMouseDown(e, dayDate)} onMouseMove={handleGridMouseMove} onMouseEnter={() => setHoveredDay(dKey)}>
                  {createDrag.active && createDrag.dayDate === dKey && (
                     <div className="absolute w-[95%] left-[2.5%] bg-blue-500/30 border-2 border-blue-600 rounded z-50 pointer-events-none text-xs text-blue-800 font-bold p-1 flex items-start justify-center" style={{ top: Math.min(createDrag.startY, createDrag.currentY), height: Math.max(Math.abs(createDrag.currentY - createDrag.startY), 15) }}>
                        {minutesToTime(Math.min(createDrag.startY, createDrag.currentY))} - {minutesToTime(Math.max(createDrag.startY, createDrag.currentY))}
                     </div>
                  )}
                  {dayEvents.map(ev => {
                    const startMins = timeToMinutes(ev.startTime);
                    const duration = timeToMinutes(ev.endTime) - startMins;
                    let styleTop = startMins;
                    let isBeingDragged = moveDrag.active && moveDrag.event.id === ev.id;
                    if (isBeingDragged) {
                       const deltaMins = Math.round((moveDrag.currentY - moveDrag.startY) / 15) * 15;
                       styleTop = startMins + deltaMins;
                    }
                    return (
                      <div
                        key={ev.id}
                        onMouseDown={(e) => handleEventMouseDown(e, ev)}
                        onClick={(e) => { e.stopPropagation(); if (!isDragging) onEventClick(ev); }}
                        onContextMenu={(e) => onContextMenu(e, ev)}
                        className={`absolute mx-1 rounded-md p-1.5 text-xs border-l-4 shadow-sm cursor-pointer hover:brightness-95 transition-all z-20 overflow-hidden ${ev.color?.bgLight || 'bg-blue-100'} ${ev.color?.border || 'border-blue-500'} ${ev.color?.text || 'text-blue-700'} ${isBeingDragged ? 'z-50 opacity-80 shadow-xl scale-105 ring-2 ring-blue-400' : ''}`}
                        style={{ top: `${styleTop}px`, height: `${Math.max(duration, 25)}px`, width: 'calc(100% - 8px)', transition: isBeingDragged ? 'none' : 'top 0.1s ease-out' }}
                      >
                        <div className="font-bold pointer-events-none">{isBeingDragged ? `${minutesToTime(styleTop)}` : `${ev.startTime} - ${ev.endTime}`}</div>
                        <div className="font-semibold truncate pointer-events-none">{ev.title}</div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeekDayView;
