import React, { useState, useEffect, useRef } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { getDaysInMonth, getFirstDayOfMonth, formatDateKey } from '../../utils';

const CustomDatePicker = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date(value || new Date()));
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => { if(value) setViewDate(new Date(value)); }, [value]);

  const daysInM = getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth());
  let startDay = getFirstDayOfMonth(viewDate.getFullYear(), viewDate.getMonth());
  const nav = (dir) => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + dir, 1));

  const handleSelect = (d) => {
    const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), d);
    onChange(formatDateKey(date));
    setIsOpen(false);
  };

  return (
    <div className="relative w-full" ref={ref}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer flex items-center justify-between text-sm text-gray-700 dark:text-gray-200"
      >
        {value}
        <CalendarIcon className="w-4 h-4 text-gray-400" />
      </div>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl z-50 w-64">
          <div className="flex justify-between items-center mb-2">
            <button onClick={(e) => {e.stopPropagation(); nav(-1)}} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-300"/></button>
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{viewDate.toLocaleString('default', {month:'long', year:'numeric'})}</span>
            <button onClick={(e) => {e.stopPropagation(); nav(1)}} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-300"/></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d => <span key={d} className="text-gray-400 font-medium">{d}</span>)}
            {[...Array(startDay)].map((_,i) => <div key={`e-${i}`} />)}
            {[...Array(daysInM)].map((_,i) => {
              const d = i+1;
              const dKey = formatDateKey(new Date(viewDate.getFullYear(), viewDate.getMonth(), d));
              return (
                <div 
                  key={d} 
                  onClick={() => handleSelect(d)}
                  className={`py-1 cursor-pointer rounded hover:bg-gray-100 dark:hover:bg-gray-700 ${dKey === value ? 'bg-blue-600 text-white hover:bg-blue-700' : 'text-gray-700 dark:text-gray-300'}`}
                >
                  {d}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDatePicker;
