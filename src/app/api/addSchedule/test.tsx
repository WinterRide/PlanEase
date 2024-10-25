import { Task } from "@/types/task";

  interface TimeRange {
    start: string;
    end: string;
  }
  
  interface TimeSlot {
    start: Date;
    end: Date;
  }

  const RESTRICTED_TIMES = [
    { start: '23:00', end: '09:00' }, // 11 PM to 9 AM
    { start: '11:00', end: '13:00' }, // 11 AM to 1 PM
    { start: '19:00', end: '20:00' }   // 7 PM to 8 PM
  ];
  
  export interface AllocationResult {
    slots: TimeSlot[];
    totalDuration: number; // In minutes
    isComplete: boolean;   // Whether the entire duration was allocated
  }
  
  const MINIMUM_SLOT_DURATION = 60; // Minimum 1 hour for each split
 export function allocateTimeSlots(
    deadline: Date,
    durationMinutes: number,
    existingTasks: Task[],
    restrictedTimes: TimeRange[] = RESTRICTED_TIMES
  ): AllocationResult {
    // Helper function to convert HH:MM to minutes since midnight
    const timeToMinutes = (time: string): number => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };
  
    // Helper function to get the start of next time period after a given time
    const getNextValidStartTime = (time: Date): Date => {
      const currentMinutes = time.getHours() * 60 + time.getMinutes();
      
      // Find the next period start if we're in a restricted period
      for (const period of restrictedTimes) {
        const startMinutes = timeToMinutes(period.start);
        const endMinutes = timeToMinutes(period.end);
        
        if ((startMinutes <= endMinutes && 
             currentMinutes >= startMinutes && 
             currentMinutes < endMinutes) ||
            (startMinutes > endMinutes && 
             (currentMinutes >= startMinutes || currentMinutes < endMinutes))) {
          
          const nextTime = new Date(time);
          nextTime.setHours(parseInt(period.end.split(':')[0]));
          nextTime.setMinutes(parseInt(period.end.split(':')[1]));
          
          // If it's an overnight period and we're before midnight
          if (startMinutes > endMinutes && currentMinutes >= startMinutes) {
            nextTime.setDate(nextTime.getDate() + 1);
          }
          
          return nextTime;
        }
      }
      
      return time;
    };
  
    // Helper function to check if a time point is restricted
    const isTimeRestricted = (timePoint: Date): boolean => {
      const timeInMinutes = timePoint.getHours() * 60 + timePoint.getMinutes();
      
      return restrictedTimes.some(period => {
        const startMinutes = timeToMinutes(period.start);
        const endMinutes = timeToMinutes(period.end);
        
        if (startMinutes <= endMinutes) {
          return timeInMinutes >= startMinutes && timeInMinutes < endMinutes;
        } else {
          return timeInMinutes >= startMinutes || timeInMinutes < endMinutes;
        }
      });
    };
  
    // Helper function to get next restriction after a time point
    const getNextRestriction = (time: Date): { start: Date; end: Date } | null => {
      let nextRestriction: { start: Date; end: Date } | null = null;
      let minDiff = Infinity;
  
      for (const period of restrictedTimes) {
        const periodStart = new Date(time);
        periodStart.setHours(parseInt(period.start.split(':')[0]));
        periodStart.setMinutes(parseInt(period.start.split(':')[1]));
  
        const periodEnd = new Date(time);
        periodEnd.setHours(parseInt(period.end.split(':')[0]));
        periodEnd.setMinutes(parseInt(period.end.split(':')[1]));
  
        // Handle overnight periods
        if (timeToMinutes(period.end) <= timeToMinutes(period.start)) {
          if (time.getTime() > periodStart.getTime()) {
            periodEnd.setDate(periodEnd.getDate() + 1);
          } else if (time.getTime() < periodEnd.getTime()) {
            periodStart.setDate(periodStart.getDate() - 1);
          }
        }
  
        const diff = periodStart.getTime() - time.getTime();
        if (diff > 0 && diff < minDiff) {
          minDiff = diff;
          nextRestriction = { start: periodStart, end: periodEnd };
        }
      }
  
      return nextRestriction;
    };
  
    // Helper function to check task conflicts
    const getConflictingTask = (start: Date, end: Date): Task | null => {
      return existingTasks.find(task => 
        !task.isCompleted && 
        ((start >= task.startTask && start < task.endTask) ||
         (end > task.startTask && end <= task.endTask) ||
         (start <= task.startTask && end >= task.endTask))
      ) || null;
    };
  
    const result: AllocationResult = {
      slots: [],
      totalDuration: 0,
      isComplete: false
    };
  
    // Start from current time
    let currentTime = new Date();
    currentTime.setSeconds(0, 0); // Reset seconds and milliseconds
    
    // If current time is in a restricted period, move to the end of that period
    currentTime = getNextValidStartTime(currentTime);
  
    let remainingDuration = durationMinutes;
  
    while (remainingDuration > 0 && currentTime.getTime() < deadline.getTime()) {
      // Check for task conflicts
      const conflictingTask = getConflictingTask(
        currentTime,
        new Date(currentTime.getTime() + remainingDuration * 60000)
      );
  
      if (conflictingTask) {
        // Skip to after the conflicting task
        currentTime = new Date(conflictingTask.endTask.getTime() + 60000); // 1-minute buffer
        currentTime = getNextValidStartTime(currentTime);
        continue;
      }
  
      // Get next restricted period
      const nextRestriction = getNextRestriction(currentTime);
      let slotDuration = remainingDuration;
      let shouldSplit = false;
  
      if (nextRestriction) {
        const availableMinutes = Math.floor(
          (nextRestriction.start.getTime() - currentTime.getTime()) / 60000
        );
  
        if (availableMinutes >= MINIMUM_SLOT_DURATION) {
          if (availableMinutes < remainingDuration) {
            slotDuration = availableMinutes;
            shouldSplit = true;
          }
        } else {
          // Skip to after the restriction if available time is less than minimum
          currentTime = new Date(nextRestriction.end);
          currentTime = getNextValidStartTime(currentTime);
          continue;
        }
      }
  
      // Create time slot
      const slotEnd = new Date(currentTime.getTime() + slotDuration * 60000);
      
      // Verify slot doesn't exceed deadline
      if (slotEnd.getTime() <= deadline.getTime()) {
        result.slots.push({
          start: new Date(currentTime),
          end: slotEnd
        });
        result.totalDuration += slotDuration;
        remainingDuration -= slotDuration;
  
        if (shouldSplit) {
          currentTime = new Date(nextRestriction!.end);
          currentTime = getNextValidStartTime(currentTime);
        } else {
          currentTime = slotEnd;
        }
      } else {
        break;
      }
    }
  
    result.isComplete = remainingDuration === 0;
    return result;
  }