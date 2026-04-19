import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const parseDate = (val) => {
  if (!val) return null;
  const [y, m, d] = val.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const toValue = (date) => {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplay = (val) => {
  const d = parseDate(val);
  if (!d) return null;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const CAL_WIDTH = 280;
const CAL_HEIGHT = 340; // approx

export default function DatePicker({ value, onChange, placeholder = 'Set date', style = {} }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);

  const selected = parseDate(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewYear, setViewYear] = useState(() => selected?.getFullYear() ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => selected?.getMonth() ?? today.getMonth());

  // Recalculate position on open
  const handleOpen = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const top = spaceBelow >= CAL_HEIGHT || spaceBelow >= spaceAbove
      ? rect.bottom + 8
      : rect.top - CAL_HEIGHT - 8;

    // Align right edge of calendar to right edge of trigger, but keep on screen
    let left = rect.right - CAL_WIDTH;
    if (left < 8) left = 8;
    if (left + CAL_WIDTH > window.innerWidth - 8) left = window.innerWidth - CAL_WIDTH - 8;

    setPos({ top, left });
    setOpen(o => !o);
  };

  // Close on outside click or scroll
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (triggerRef.current && triggerRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('scroll', () => setOpen(false), true);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('scroll', () => setOpen(false), true);
    };
  }, [open]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(v => v - 1); }
    else setViewMonth(v => v - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(v => v + 1); }
    else setViewMonth(v => v + 1);
  };

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isSelected = (d) => {
    if (!d || !selected) return false;
    return selected.getFullYear() === viewYear && selected.getMonth() === viewMonth && selected.getDate() === d;
  };
  const isToday = (d) => {
    if (!d) return false;
    return today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === d;
  };

  const selectDay = (d) => {
    if (!d) return;
    onChange(toValue(new Date(viewYear, viewMonth, d)));
    setOpen(false);
  };

  const calendar = (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.97 }}
          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          onMouseDown={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            zIndex: 99999,
            background: '#111113',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px',
            padding: '20px',
            width: `${CAL_WIDTH}px`,
            boxShadow: '0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <button onClick={prevMonth} style={navBtn}>
              <ChevronLeft size={15} color="rgba(255,255,255,0.6)" />
            </button>
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'white', fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.2px' }}>
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button onClick={nextMonth} style={navBtn}>
              <ChevronRight size={15} color="rgba(255,255,255,0.6)" />
            </button>
          </div>

          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '6px' }}>
            {DAYS.map((d, i) => (
              <div key={i} style={{ textAlign: 'center', fontSize: '10px', fontWeight: '600', color: 'rgba(255,255,255,0.22)', fontFamily: "'DM Sans', sans-serif", padding: '4px 0', letterSpacing: '0.5px' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Date grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {cells.map((day, idx) => {
              const sel = isSelected(day);
              const tod = isToday(day);
              return (
                <button
                  key={idx}
                  onClick={() => selectDay(day)}
                  disabled={!day}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9px',
                    border: 'none',
                    background: sel ? 'var(--accent-orange)' : tod ? 'rgba(255,126,0,0.12)' : 'transparent',
                    color: sel ? 'white' : tod ? 'var(--accent-orange)' : day ? 'rgba(255,255,255,0.8)' : 'transparent',
                    fontSize: '13px',
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: sel ? '700' : tod ? '600' : '400',
                    cursor: day ? 'pointer' : 'default',
                    transition: 'background 0.12s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: sel ? '0 0 14px rgba(255,126,0,0.35)' : 'none',
                  }}
                  onMouseEnter={e => { if (day && !sel) e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
                  onMouseLeave={e => { if (day && !sel) e.currentTarget.style.background = tod ? 'rgba(255,126,0,0.12)' : 'transparent'; }}
                >
                  {day || ''}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <button onClick={() => { onChange(''); setOpen(false); }}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', padding: '4px 0' }}>
              Clear
            </button>
            <button onClick={() => { onChange(toValue(today)); setOpen(false); }}
              style={{ background: 'none', border: 'none', color: 'var(--accent-orange)', fontSize: '12px', fontFamily: "'DM Sans', sans-serif", fontWeight: '600', cursor: 'pointer', padding: '4px 0' }}>
              Today
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div ref={triggerRef} style={{ position: 'relative', display: 'inline-block', ...style }}>
      <button
        onClick={handleOpen}
        style={{
          width: '100%',
          padding: '10px 14px',
          borderRadius: '12px',
          border: open ? '1px solid rgba(255,126,0,0.5)' : '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(255,255,255,0.04)',
          color: value ? 'white' : 'rgba(255,255,255,0.3)',
          fontSize: '13px',
          fontFamily: "'DM Sans', sans-serif",
          fontWeight: value ? '500' : '400',
          cursor: 'pointer',
          textAlign: 'left',
          transition: 'border-color 0.2s',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {formatDisplay(value) ?? placeholder}
      </button>

      {createPortal(calendar, document.body)}
    </div>
  );
}

const navBtn = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: '8px',
  width: '28px',
  height: '28px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};
