import { useState } from "react";
import { Task } from "@/types/task";

type Props = {
  tasks: Task[]; // list of overdue tasks
  onClose: (remainingTasks: Task[]) => void; // callback to return unchecked tasks
};

export function OverDeadlineTaskModal({ tasks, onClose }: Props) {
  // keep track of checked tasks
  const [checkedTaskIds, setCheckedTaskIds] = useState<Set<string>>(new Set());

  const toggleTask = (taskId: string) => {
    setCheckedTaskIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  const handleConfirm = () => {
    // return only unchecked tasks
    const remainingTasks = tasks.filter(task => !checkedTaskIds.has(task.id));
    onClose(remainingTasks);
  };

  return (
    <div className="absolute outer-layout justify-center items-center bg-black/50 backdrop-blur">
      <div className="flex flex-col lg:w-[760px] md:w-[600px] w-[400px] h-[500px] rounded-lg bg-[var(--primary-background)] p-8 gap-4">
        <h2 className="text-4xl font-bold">Time to Tidy Up!</h2>
        <p>Some tasks have been overdue for more than 7 days. Select the ones you want to keep.</p>
        <div className="w-full h-full border-2 rounded-lg p-4">
            {tasks.map(task => (
                <label key={task.id} className="flex justify-between items-center gap-2">
                    <span>{task.name}</span>
                    <input type="checkbox" checked={checkedTaskIds.has(task.id)} onChange={() => toggleTask(task.id)} className="w-4 h-4" />
                </label>
            ))}
        </div>

        <button onClick={handleConfirm} className="mt-auto bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded">
          Confirm
        </button>
      </div>
    </div>
  );
}
