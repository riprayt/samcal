import React, { useState, useEffect } from 'react';
import { MoreVertical, Trash2, X, Clock, FileText, Calendar } from 'lucide-react';
import CustomDatePicker from '../ui/CustomDatePicker';
import CustomSelectUI from '../ui/CustomSelectUI';
import { COLORS } from '../../constants';
import { formatDateKey } from '../../utils';

const EventModal = ({ isOpen, onClose, onDelete, onSave, initialData, calendars = [] }) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [startD, setStartD] = useState('');
  const [endD, setEndD] = useState('');
  const [startT, setStartT] = useState('09:00');
  const [endT, setEndT] = useState('10:00');
  const [color, setColor] = useState(COLORS[1]);
  const [calendarId, setCalendarId] = useState('');
  const [isAllDay, setIsAllDay] = useState(false);

  useEffect(() => {
    if (isOpen && initialData) {
      setTitle(initialData.title || '');
      setDesc(initialData.description || '');
      setStartD(initialData.startDate || initialData.date || formatDateKey(new Date()));
      setEndD(initialData.endDate || initialData.date || formatDateKey(new Date()));
      setStartT(initialData.startTime || '09:00');
      setEndT(initialData.endTime || '10:00');
      setColor(initialData.color || COLORS[1]);
      setCalendarId(initialData.calendarId || (calendars.length > 0 ? calendars[0].id : ''));
      setIsAllDay(initialData.isAllDay || false);
    } else if (isOpen && calendars.length > 0) {
      setCalendarId(calendars[0].id);
      setIsAllDay(false);
    }
  }, [isOpen, initialData, calendars]);

  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Escape') {
      e.preventDefault();
      onSave({title, description: desc, startDate: startD, endDate: endD, startTime: startT, endTime: endT, color, calendarId, isAllDay});
    }
  };

  if (!isOpen) return null;

  const timeOptions = Array.from({ length: 24 * 4 }, (_, i) => {
      const total = i * 15; const h = Math.floor(total / 60); const m = total % 60;
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]" onKeyDown={handleKeyDown}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-[500px] mx-4 overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="bg-gray-50 dark:bg-gray-700/50 px-4 py-3 flex justify-between items-center border-b border-gray-100 dark:border-gray-600">
          <MoreVertical className="w-4 h-4 text-gray-400"/>
          <div className="flex space-x-2">
            {initialData?.id && <button onClick={onDelete} className="p-1.5 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded"><Trash2 className="w-4 h-4"/></button>}
            <button onClick={onClose} className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 rounded"><X className="w-4 h-4"/></button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <input autoFocus className="w-full text-2xl font-normal text-gray-800 dark:text-white border-b-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 bg-transparent outline-none pb-1" placeholder="Add title" value={title} onChange={e => setTitle(e.target.value)} />
          <div className="flex flex-col space-y-3">
             <div className="flex items-center space-x-2">
               <Clock className="w-5 h-5 text-gray-400" />
               <div className="flex-1 flex flex-col gap-2">
                 <div className="flex items-center space-x-2">
                   <input type="checkbox" id="allDay" checked={isAllDay} onChange={e => setIsAllDay(e.target.checked)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                   <label htmlFor="allDay" className="text-sm text-gray-700 dark:text-gray-300">All day</label>
                 </div>
                 <div className="flex gap-2">
                   <CustomDatePicker value={startD} onChange={setStartD} />
                   {!isAllDay && <div className="w-28"><CustomSelectUI value={startT} onChange={setStartT} options={timeOptions}/></div>}
                 </div>
               </div>
             </div>
             <div className="flex items-center space-x-2">
               <div className="w-5" />
               <div className="flex-1 flex gap-2">
                 <CustomDatePicker value={endD} onChange={setEndD} />
                 {!isAllDay && <div className="w-28"><CustomSelectUI value={endT} onChange={setEndT} options={timeOptions}/></div>}
               </div>
             </div>
          </div>
          
          {calendars.length > 0 && (
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div className="flex-1">
                <select 
                  value={calendarId} 
                  onChange={(e) => setCalendarId(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-md px-3 py-2 text-sm text-gray-700 dark:text-white outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {calendars.map(cal => (
                    <option key={cal.id} value={cal.id}>{cal.name}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="flex items-start space-x-3"><FileText className="w-5 h-5 text-gray-400 mt-1" /><textarea className="flex-1 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2 text-sm text-gray-700 dark:text-white resize-none outline-none focus:ring-1 focus:ring-blue-500" rows={3} placeholder="Add description" value={desc} onChange={e => setDesc(e.target.value)} /></div>
          <div className="flex items-center space-x-3"><div className={`w-5 h-5 rounded-full ${color.value} ring-2 ring-offset-1 ring-gray-200`}></div><div className="flex-1 flex flex-wrap gap-2">{COLORS.map(c => (<button key={c.name} onClick={() => setColor(c)} className={`w-5 h-5 rounded-full ${c.value} hover:scale-110 transition-transform`} />))}</div></div>
        </div>
        <div className="px-6 py-4 flex justify-end"><button onClick={() => onSave({title, description: desc, startDate: startD, endDate: endD, startTime: startT, endTime: endT, color, calendarId, isAllDay})} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium shadow-sm">Save</button></div>
      </div>
    </div>
  );
};

export default EventModal;
