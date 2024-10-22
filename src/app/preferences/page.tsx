"use client";
import { useUser } from '@/UserProvider';
import { useState, useEffect } from 'react';

// Define the DateRange type
interface DateRange {
  day: string;
  startTime: string; // Format: HH:MM
  endTime: string;   // Format: HH:MM
}

export default function AddDateRange() {
  const [day, setDay] = useState<string>('');
  const [start, setStart] = useState<string>(''); // Time in HH:MM format
  const [end, setEnd] = useState<string>('');     // Time in HH:MM format
  const [message, setMessage] = useState<string>('');
  const [dateRanges, setDateRanges] = useState<DateRange[]>([]);
  const { user } = useUser();
  const userId = user?.uid;

  useEffect(() => {
    if (userId) {
      fetch(`/api/getDateRanges?userId=${userId}`)
        .then(res => res.json())
        .then(data => {
          setDateRanges(data.dateRanges as DateRange[]);
        })
        .catch(err => console.error('Failed to fetch date ranges:', err));
    }
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/addSchedule', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, day, startTime: start, endTime: end }),
    });

    if (!res.ok) {
      const errorMessage = await res.text();
      console.error('Error:', errorMessage);
      setMessage(errorMessage);
      return;
    }

    const result = await res.json();
    setMessage(result.message);

    // Refetch the updated date ranges
    fetch(`/api/getSchedule?userId=${userId}`)
      .then(res => res.json())
      .then(data => setDateRanges(data.dateRanges as DateRange[]));
  };

  return (
    <div className='mt-20'>
      <h1>Add Date Range</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Day:
          <select value={day} onChange={(e) => setDay(e.target.value)} required>
            <option value="">Select a day</option>
            <option value="Monday">Monday</option>
            <option value="Tuesday">Tuesday</option>
            <option value="Wednesday">Wednesday</option>
            <option value="Thursday">Thursday</option>
            <option value="Friday">Friday</option>
            <option value="Saturday">Saturday</option>
            <option value="Sunday">Sunday</option>
          </select>
        </label>
        <br />
        <label>
          Start Time:
          <input
            type="time"  // Change to time input type
            value={start}
            onChange={(e) => setStart(e.target.value)}
            required
          />
        </label>
        <br />
        <label>
          End Time:
          <input
            type="time"  // Change to time input type
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            required
          />
        </label>
        <br />
        <button type="submit">Add Date Range</button>
      </form>
      {message && <p>{message}</p>}

      <h2>Existing Date Ranges:</h2>
      <ul>
        {dateRanges.map((range, index) => (
          <li key={index}>
            Day: {range.day}, Start: {range.startTime}, End: {range.endTime}
          </li>
        ))}
      </ul>
    </div>
  );
}
