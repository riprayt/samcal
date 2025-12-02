import React, { useState, useEffect } from 'react';
import { Plus, ChevronLeft, ChevronRight, Check, ChevronDown, ChevronUp, Trash2, Sun, Moon, Cloud, RefreshCw } from 'lucide-react';
import { getDaysInMonth, getFirstDayOfMonth, formatDateKey } from '../../utils';
import { COLORS } from '../../constants';

const Sidebar = ({ currentDate, setCurrentDate, onCreateClick, isOpen, onClose, selectedColors, toggleColor, calendars = [], selectedCalendars = [], toggleCalendar, onAddCalendar, onDeleteCalendar, isDarkMode, setIsDarkMode, connectedProvider, onSyncClick }) => {
  const [miniDate, setMiniDate] = useState(new Date(currentDate));
  const [isColorsOpen, setIsColorsOpen] = useState(true);
  const [contextMenu, setContextMenu] = useState(null);

  useEffect(() => setMiniDate(new Date(currentDate)), [currentDate]);
  
  useEffect(() => {
    const close = () => setContextMenu(null);
    if (contextMenu) document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [contextMenu]);

  const handleContextMenu = (e, calId) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, calendarId: calId });
  };

  const days = getDaysInMonth(miniDate.getFullYear(), miniDate.getMonth());
  let start = getFirstDayOfMonth(miniDate.getFullYear(), miniDate.getMonth());
  const nav = (dir) => setMiniDate(new Date(miniDate.getFullYear(), miniDate.getMonth() + dir));
  
  if (!isOpen) return null;
  
  return (
    <>
      {/* Mobile Backdrop */}
      <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col shrink-0 h-full transition-all absolute md:relative z-50 shadow-xl md:shadow-none">
        {contextMenu && (
          <div 
            className="fixed z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-md py-1 w-32 animate-in fade-in duration-100"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            <button 
              onClick={() => onDeleteCalendar(contextMenu.calendarId)}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center"
            >
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </button>
          </div>
        )}
        <div className="p-4"><button onClick={onCreateClick} className="w-full bg-white dark:bg-gray-700 border dark:border-gray-600 shadow hover:shadow-md rounded-full px-4 py-3 flex items-center space-x-2 text-gray-600 dark:text-gray-200 transition-all group"><div className="p-1 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-full text-white"><Plus className="w-5 h-5" /></div><span className="font-medium">Create</span></button></div>
        <div className="px-4 pb-4 border-b border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-2"><span className="text-sm font-bold text-gray-800 dark:text-gray-200">{miniDate.toLocaleString('default', {month:'long', year:'numeric'})}</span><div className="flex space-x-1"><button onClick={() => nav(-1)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><ChevronLeft className="w-4 h-4"/></button><button onClick={() => nav(1)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><ChevronRight className="w-4 h-4"/></button></div></div>
            <div className="grid grid-cols-7 text-center text-[10px] gap-y-2">{['M','T','W','T','F','S','S'].map(d => <span key={d} className="text-gray-400">{d}</span>)}{[...Array(start)].map((_,i) => <div key={`m-e-${i}`}/>)}{[...Array(days)].map((_,i) => {const d = i+1; const dStr = formatDateKey(new Date(miniDate.getFullYear(), miniDate.getMonth(), d)); const isSel = dStr === formatDateKey(currentDate); return (<div key={d} onClick={() => setCurrentDate(new Date(miniDate.getFullYear(), miniDate.getMonth(), d))} className={`w-6 h-6 mx-auto flex items-center justify-center rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${isSel ? 'bg-blue-100 text-blue-700 font-bold dark:bg-blue-900 dark:text-blue-300' : 'text-gray-700 dark:text-gray-400'}`}>{d}</div>)})}</div>
        </div>
        <div className="p-4 overflow-y-auto flex-1">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase">My Calendars</h3>
          <button onClick={() => {
            const name = prompt("Enter calendar name:");
            if (name) onAddCalendar(name);
          }} className="text-gray-500 hover:text-blue-600 dark:hover:text-blue-400">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-2 mb-6">
          {calendars.map(cal => (
            <div 
              key={cal.id} 
              className="flex items-center space-x-2 cursor-pointer group"
              onClick={() => toggleCalendar(cal.id)}
              onContextMenu={(e) => handleContextMenu(e, cal.id)}
            >
              <div className={`w-4 h-4 rounded flex items-center justify-center border ${selectedCalendars.includes(cal.id) ? 'bg-blue-500 border-blue-500' : 'border-gray-300 dark:border-gray-600'}`}>
                {selectedCalendars.includes(cal.id) && <Check className="w-3 h-3 text-white" />}
              </div>
              <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                {cal.name}
              </span>
            </div>
          ))}
        </div>
        
        <div 
          className="flex items-center justify-between cursor-pointer mb-3 group"
          onClick={() => setIsColorsOpen(!isColorsOpen)}
        >
          <h3 className="text-xs font-semibold text-gray-500 uppercase group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">Filter by Color</h3>
          {isColorsOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
        
        {isColorsOpen && (
          <div className="space-y-2 animate-in slide-in-from-top-2 duration-200">
            {COLORS.map(color => (
              <div 
                key={color.name} 
                className="flex items-center space-x-2 cursor-pointer group"
                onClick={() => toggleColor(color.name)}
              >
                <div className={`w-4 h-4 rounded flex items-center justify-center border ${selectedColors.includes(color.name) ? color.value + ' border-transparent' : 'border-gray-300 dark:border-gray-600'}`}>
                  {selectedColors.includes(color.name) && <Check className="w-3 h-3 text-white" />}
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                  {color.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 md:hidden mt-auto">
        <div className="flex items-center justify-between">
           <button onClick={() => setIsDarkMode(!isDarkMode)} className="flex items-center space-x-2 text-sm font-medium text-gray-600 dark:text-gray-300 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
              {isDarkMode ? <Sun className="w-5 h-5"/> : <Moon className="w-5 h-5"/>}
              <span>{isDarkMode ? 'Light' : 'Dark'}</span>
           </button>
           <button onClick={onSyncClick} className="flex items-center space-x-2 text-sm font-medium text-gray-600 dark:text-gray-300 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
              {connectedProvider ? <Cloud className="w-5 h-5 text-green-500"/> : <RefreshCw className="w-5 h-5"/>}
              <span>Sync</span>
           </button>
        </div>
      </div>
    </aside>
  </>
  );
};

export default Sidebar;
