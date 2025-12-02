import React, { useEffect, useRef } from 'react';
import { Copy, Palette, Trash2 } from 'lucide-react';

const ContextMenu = ({ x, y, onClose, onAction, colors }) => {
  const menuRef = useRef(null);
  
  useEffect(() => {
    const handleClick = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  // Ekran dışına taşmayı önleme (basit)
  const style = { top: y, left: x };
  if (window.innerWidth - x < 180) style.left = x - 180;
  if (window.innerHeight - y < 200) style.top = y - 200;

  return (
    <div ref={menuRef} className="fixed z-[60] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-xl w-44 py-1 animate-in fade-in duration-100" style={style}>
      <button onClick={() => onAction('duplicate')} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center">
        <Copy className="w-4 h-4 mr-2" /> Duplicate
      </button>
      <div className="px-4 py-2 border-t border-b border-gray-100 dark:border-gray-700">
        <div className="text-xs text-gray-500 mb-2 flex items-center"><Palette className="w-3 h-3 mr-1"/> Change Color</div>
        <div className="grid grid-cols-4 gap-2">
          {colors.map(c => (
            <div key={c.name} onClick={() => onAction('color', c)} className={`w-5 h-5 rounded-full cursor-pointer ${c.value} hover:scale-110 transition-transform`}></div>
          ))}
        </div>
      </div>
      <button onClick={() => onAction('delete')} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center">
        <Trash2 className="w-4 h-4 mr-2" /> Delete
      </button>
    </div>
  );
};

export default ContextMenu;
