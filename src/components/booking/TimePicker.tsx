import { useEffect, useRef, useState } from 'react';

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const pad = (value: number) => String(value).padStart(2, '0');

export default function TimePicker({ value, onChange }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState('12');
  const [minute, setMinute] = useState('00');
  const [period, setPeriod] = useState('PM');
  const trigger = useRef<HTMLButtonElement>(null);
  const hourSelect = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (open) hourSelect.current?.focus();
  }, [open]);

  function openPicker() {
    const [hours, minutes] = (value || '12:00').split(':').map(Number);
    setHour(String(hours % 12 || 12));
    setMinute(pad(minutes));
    setPeriod(hours >= 12 ? 'PM' : 'AM');
    setOpen(true);
  }

  function closePicker() {
    setOpen(false);
    trigger.current?.focus();
  }

  function confirmTime() {
    const hours = Number(hour) % 12 + (period === 'PM' ? 12 : 0);
    onChange(`${pad(hours)}:${minute}`);
    closePicker();
  }

  const [hours, minutes] = (value || '12:00').split(':').map(Number);
  const display = value ? `${hours % 12 || 12}:${pad(minutes)} ${hours >= 12 ? 'PM' : 'AM'}` : 'Choose a time';

  return (
    <div className="time-picker">
      <span id="appointment-time-label" className="time-picker-label">Preferred time (Pakistan)</span>
      <button ref={trigger} id="appointment-time" type="button" className="time-picker-trigger"
        aria-labelledby="appointment-time-label appointment-time" aria-expanded={open}
        aria-controls="time-picker-panel" onClick={() => open ? closePicker() : openPicker()}>
        <span>{display}</span><span aria-hidden="true">◷</span>
      </button>
      {open && (
        <div id="time-picker-panel" className="time-picker-panel" role="group" aria-label="Choose a time in Pakistan"
          onKeyDown={event => {
            if (event.key === 'Escape') { event.preventDefault(); closePicker(); }
          }}>
          <div className="time-picker-wheels">
            <label>Hour<select ref={hourSelect} aria-label="Time hour" size={5} value={hour} onChange={event => setHour(event.target.value)}>
              {Array.from({length:12}, (_, index) => <option key={index + 1} value={index + 1}>{pad(index + 1)}</option>)}
            </select></label>
            <label>Minute<select aria-label="Time minute" size={5} value={minute} onChange={event => setMinute(event.target.value)}>
              {Array.from({length:60}, (_, index) => <option key={index} value={pad(index)}>{pad(index)}</option>)}
            </select></label>
            <label>Period<select aria-label="Time period" size={5} value={period} onChange={event => setPeriod(event.target.value)}>
              <option>AM</option><option>PM</option>
            </select></label>
          </div>
          <div className="time-picker-actions"><button type="button" className="booking-back" onClick={closePicker}>Cancel</button><button type="button" className="editorial-button" onClick={confirmTime}>Use this time</button></div>
        </div>
      )}
    </div>
  );
}
