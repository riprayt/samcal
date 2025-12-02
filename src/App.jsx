import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, 
  RefreshCw, Moon, Sun, Cloud, Menu, HardDrive 
} from 'lucide-react';
import { COLORS, VIEW_MODES } from './constants';
import { generateId, formatDateKey } from './utils';
import Sidebar from './components/calendar/Sidebar';
import MonthView from './components/calendar/MonthView';
import WeekDayView from './components/calendar/WeekDayView';
import EventModal from './components/calendar/EventModal';
import ContextMenu from './components/ui/ContextMenu';

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState(VIEW_MODES.MONTH);
  const [events, setEvents] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [modalInitialData, setModalInitialData] = useState(null);
  const [connectedProvider, setConnectedProvider] = useState(null);
  const [contextMenu, setContextMenu] = useState({ isOpen: false, x: 0, y: 0, event: null });
  const [selectedColors, setSelectedColors] = useState(COLORS.map(c => c.name));
  const [isLoaded, setIsLoaded] = useState(false);
  const [calendars, setCalendars] = useState([]);
  const [selectedCalendars, setSelectedCalendars] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [storageMode, setStorageMode] = useState('api'); // 'api' or 'local'

  useEffect(() => {
    Promise.all([
      fetch('/api/events', { cache: 'no-store' }).then(res => {
        if (!res.ok) throw new Error('Failed to fetch events');
        return res.json();
      }),
      fetch('/api/calendars', { cache: 'no-store' }).then(res => {
        if (!res.ok) throw new Error('Failed to fetch calendars');
        return res.json();
      })
    ])
    .then(([eventsData, calendarsData]) => {
      if (Array.isArray(eventsData)) setEvents(eventsData);
      if (Array.isArray(calendarsData)) {
        setCalendars(calendarsData);
        setSelectedCalendars(calendarsData.map(c => c.id));
      }
      setIsLoaded(true);
      setLoadError(false);
      setStorageMode('api');
    })
    .catch(err => {
      console.warn('API unavailable, falling back to localStorage', err);
      setStorageMode('local');
      
      // Load from localStorage
      try {
        const localEvents = JSON.parse(localStorage.getItem('samcal-events') || '[]');
        const localCalendars = JSON.parse(localStorage.getItem('samcal-calendars') || '[]');
        
        setEvents(localEvents);
        if (localCalendars.length > 0) {
          setCalendars(localCalendars);
          setSelectedCalendars(localCalendars.map(c => c.id));
        } else {
          // Default calendar if none exists
          const defaultCal = { id: 'default', name: 'Personal', color: 'blue' };
          setCalendars([defaultCal]);
          setSelectedCalendars([defaultCal.id]);
        }
        setIsLoaded(true);
        setLoadError(false);
      } catch (e) {
        console.error('Failed to load from localStorage', e);
        setLoadError(true);
      }
    });

    const theme = localStorage.getItem('samcal-theme');
    const provider = localStorage.getItem('samcal-provider');
    if (theme === 'dark') setIsDarkMode(true);
    if (provider) setConnectedProvider(provider);
  }, []);

  useEffect(() => {
    if (isLoaded && !loadError) {
      if (storageMode === 'api') {
        fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(events)
        }).catch(err => console.error('Failed to save events', err));
      } else {
        localStorage.setItem('samcal-events', JSON.stringify(events));
      }
    }
  }, [events, isLoaded, loadError, storageMode]);

  useEffect(() => {
    if (isLoaded && !loadError) {
      if (storageMode === 'api') {
        fetch('/api/calendars', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(calendars)
        }).catch(err => console.error('Failed to save calendars', err));
      } else {
        localStorage.setItem('samcal-calendars', JSON.stringify(calendars));
      }
    }
  }, [calendars, isLoaded, loadError, storageMode]);

  useEffect(() => localStorage.setItem('samcal-theme', isDarkMode ? 'dark' : 'light'), [isDarkMode]);

  const navDate = (dir) => {
    const newDate = new Date(currentDate);
    if (viewMode === VIEW_MODES.MONTH) newDate.setMonth(newDate.getMonth() + dir);
    else if (viewMode === VIEW_MODES.WEEK) newDate.setDate(newDate.getDate() + (dir * 7));
    else newDate.setDate(newDate.getDate() + dir);
    setCurrentDate(newDate);
  };

  const handleEventSave = (data) => {
    if (!data.title.trim()) return;
    const newEv = { ...data, date: data.startDate, calendarId: data.calendarId || calendars[0]?.id };
    if (selectedEvent) {
      setEvents(events.map(e => e.id === selectedEvent.id ? { ...e, ...newEv } : e));
    } else {
      setEvents([...events, { id: generateId(), created: new Date().toISOString(), ...newEv }]);
    }
    setIsModalOpen(false);
  };
  
  const handleEventMove = (originalEvent, changes) => {
    setEvents(prev => prev.map(e => e.id === originalEvent.id ? { ...e, ...changes } : e));
  };

  const handleEventDelete = () => {
    if (selectedEvent) setEvents(events.filter(e => e.id !== selectedEvent.id));
    setIsModalOpen(false);
  };

  const openNewModal = (dateStr = null, startTime = '09:00', endTime = '10:00') => {
    const d = dateStr || formatDateKey(new Date());
    setSelectedEvent(null);
    setModalInitialData({ startDate: d, endDate: d, startTime, endTime });
    setIsModalOpen(true);
  };

  const openEditModal = (ev) => {
    setSelectedEvent(ev);
    setModalInitialData(ev);
    setIsModalOpen(true);
  };

  // Context Menu Handlers
  const handleContextMenu = (e, event) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ isOpen: true, x: e.clientX, y: e.clientY, event });
  };

  const handleContextAction = (action, payload) => {
    if (!contextMenu.event) return;
    const ev = contextMenu.event;
    
    if (action === 'delete') {
      setEvents(events.filter(e => e.id !== ev.id));
    } else if (action === 'duplicate') {
      const newEv = { ...ev, id: generateId(), title: `${ev.title} (Copy)` };
      setEvents([...events, newEv]);
    } else if (action === 'color') {
      setEvents(events.map(e => e.id === ev.id ? { ...e, color: payload } : e));
    }
    setContextMenu({ ...contextMenu, isOpen: false });
  };

  const toggleColor = (colorName) => {
    setSelectedColors(prev => 
      prev.includes(colorName) 
        ? prev.filter(c => c !== colorName) 
        : [...prev, colorName]
    );
  };

  const toggleCalendar = (calendarId) => {
    setSelectedCalendars(prev => 
      prev.includes(calendarId) 
        ? prev.filter(id => id !== calendarId) 
        : [...prev, calendarId]
    );
  };

  const addCalendar = async (name) => {
    const newCal = { id: generateId(), name, color: 'blue' };
    const updatedCalendars = [...calendars, newCal];
    
    if (storageMode === 'local') {
      setCalendars(updatedCalendars);
      setSelectedCalendars([...selectedCalendars, newCal.id]);
      return;
    }

    try {
      const res = await fetch('/api/calendars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCalendars)
      });
      if (res.ok) {
        setCalendars(updatedCalendars);
        setSelectedCalendars([...selectedCalendars, newCal.id]);
      }
    } catch (err) {
      console.error("Failed to add calendar", err);
    }
  };

  const deleteCalendar = async (id) => {
    if (calendars.length <= 1) {
      alert("You must have at least one calendar.");
      return;
    }
    if (!confirm("Are you sure you want to delete this calendar?")) return;

    const updatedCalendars = calendars.filter(c => c.id !== id);
    
    if (storageMode === 'local') {
      setCalendars(updatedCalendars);
      setSelectedCalendars(selectedCalendars.filter(cid => cid !== id));
      return;
    }

    try {
      const res = await fetch('/api/calendars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCalendars)
      });
      if (res.ok) {
        setCalendars(updatedCalendars);
        setSelectedCalendars(selectedCalendars.filter(cid => cid !== id));
      }
    } catch (err) {
      console.error("Failed to delete calendar", err);
    }
  };

  const filteredEvents = events.filter(e => 
    (!e.color || selectedColors.includes(e.color.name)) &&
    (!e.calendarId || selectedCalendars.includes(e.calendarId))
  );

  return (
    <div className={`${isDarkMode ? 'dark' : ''} h-screen flex flex-col font-sans bg-white dark:bg-gray-900 overflow-hidden`}>
      <header className="h-16 border-b border-gray-200 dark:border-gray-700 px-4 flex items-center justify-between shrink-0 bg-white dark:bg-gray-800 z-30">
        <div className="flex items-center space-x-2 md:space-x-4">
           <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"><Menu className="w-5 h-5 text-gray-600 dark:text-gray-300"/></button>
           <div className="flex items-center space-x-2 mr-2 md:mr-4"><CalendarIcon className="w-8 h-8 text-blue-600" /><span className="text-xl font-medium text-gray-700 dark:text-gray-200 hidden md:block">SamCal</span></div>
           <button onClick={() => setCurrentDate(new Date())} className="px-2 py-1 md:px-3 md:py-1.5 border border-gray-300 dark:border-gray-600 rounded text-xs md:text-sm font-medium text-gray-700 dark:text-gray-200">Today</button>
           <div className="flex space-x-1"><button onClick={() => navDate(-1)} className="p-1 md:p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"><ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-300"/></button><button onClick={() => navDate(1)} className="p-1 md:p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"><ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-300"/></button></div>
           <h2 className="text-sm md:text-lg font-medium text-gray-700 dark:text-gray-200 ml-2 truncate max-w-[100px] md:max-w-none">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
        </div>
        <div className="flex items-center space-x-2 md:space-x-3">
           <div className="flex bg-gray-100 dark:bg-gray-700 rounded-md p-0.5">
             {[VIEW_MODES.DAY, VIEW_MODES.WEEK, VIEW_MODES.MONTH].map(m => (
               <button key={m} onClick={() => setViewMode(m)} className={`px-2 py-1 md:px-3 rounded text-xs md:text-sm font-medium transition-all ${viewMode === m ? 'bg-white dark:bg-gray-600 shadow-sm text-gray-800 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                 {m === 'day' ? 'D' : m === 'week' ? 'W' : 'M'}
                 <span className="hidden md:inline">{m === 'day' ? 'ay' : m === 'week' ? 'eek' : 'onth'}</span>
               </button>
             ))}
           </div>
           <button onClick={() => setIsSyncOpen(true)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full hidden md:block">{connectedProvider ? <Cloud className="w-5 h-5 text-green-500"/> : <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300"/>}</button>
           <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full hidden md:block">{isDarkMode ? <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300"/> : <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300"/>}</button>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)}
          currentDate={currentDate} 
          setCurrentDate={setCurrentDate} 
          onCreateClick={() => { openNewModal(); setSidebarOpen(false); }}
          selectedColors={selectedColors}
          toggleColor={toggleColor}
          calendars={calendars}
          selectedCalendars={selectedCalendars}
          toggleCalendar={toggleCalendar}
          onAddCalendar={addCalendar}
          onDeleteCalendar={deleteCalendar}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          connectedProvider={connectedProvider}
          onSyncClick={() => setIsSyncOpen(true)}
        />
        <main className="flex-1 overflow-hidden bg-white dark:bg-gray-900 relative w-full">
           {viewMode === VIEW_MODES.MONTH ? (
             <MonthView currentDate={currentDate} events={filteredEvents} onDateClick={(d) => { setCurrentDate(new Date(d)); setViewMode(VIEW_MODES.DAY); }} onEventClick={openEditModal} onContextMenu={handleContextMenu} />
           ) : (
             <WeekDayView 
               currentDate={currentDate} 
               viewMode={viewMode}
               events={filteredEvents}
               onEventClick={openEditModal}
               onDragSelectionEnd={(d, s, e) => openNewModal(d, s, e)}
               onEventMove={handleEventMove}
               onContextMenu={handleContextMenu}
             />
           )}
           {!sidebarOpen && <button onClick={() => openNewModal()} className="absolute bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center z-20"><Plus className="w-8 h-8"/></button>}
        </main>
      </div>
      <EventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onDelete={handleEventDelete} 
        onSave={handleEventSave} 
        initialData={modalInitialData}
        calendars={calendars}
      />
      {contextMenu.isOpen && <ContextMenu x={contextMenu.x} y={contextMenu.y} onClose={() => setContextMenu({ ...contextMenu, isOpen: false })} onAction={handleContextAction} colors={COLORS} />}
      {isSyncOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center"><RefreshCw className="w-4 h-4 mr-2"/> Sync</h3>
              <div className="flex space-x-2 mb-4"><button onClick={() => {setConnectedProvider('dropbox'); localStorage.setItem('samcal-provider','dropbox');}} className={`flex-1 py-2 rounded border text-sm flex items-center justify-center ${connectedProvider === 'dropbox' ? 'bg-blue-600 text-white' : 'bg-gray-50 dark:bg-gray-700 dark:text-gray-200'}`}><HardDrive className="w-4 h-4 mr-2"/> Dropbox</button><button onClick={() => {setConnectedProvider('onedrive'); localStorage.setItem('samcal-provider','onedrive');}} className={`flex-1 py-2 rounded border text-sm flex items-center justify-center ${connectedProvider === 'onedrive' ? 'bg-blue-600 text-white' : 'bg-gray-50 dark:bg-gray-700 dark:text-gray-200'}`}><Cloud className="w-4 h-4 mr-2"/> OneDrive</button></div>
              <div className="flex justify-end"><button onClick={() => setIsSyncOpen(false)} className="text-gray-500 hover:text-gray-700 text-sm">Close</button></div>
           </div>
        </div>
      )}
    </div>
  );
}
