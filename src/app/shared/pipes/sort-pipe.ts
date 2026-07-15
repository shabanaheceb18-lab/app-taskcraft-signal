import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../../core/models/task.modal';

@Pipe({
  name: 'sortTasks',
  standalone: true,
  pure: true
})
export class SortPipe implements PipeTransform {
  transform(
    tasks: Task[], 
    sortBy: keyof Task = 'createdAt', 
    ascending: boolean = true
  ): Task[] {
    if (!tasks || tasks.length === 0) return tasks;

    return [...tasks].sort((a, b) => {
      let valueA = a[sortBy];
      let valueB = b[sortBy];

      // Handle date objects
      if (valueA instanceof Date && valueB instanceof Date) {
        return ascending 
          ? valueA.getTime() - valueB.getTime()
          : valueB.getTime() - valueA.getTime();
      }

      // Handle strings
      if (typeof valueA === 'string' && typeof valueB === 'string') {
        return ascending 
          ? valueA.localeCompare(valueB)
          : valueB.localeCompare(valueA);
      }

      // Handle numbers
      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return ascending ? valueA - valueB : valueB - valueA;
      }

      return 0;
    });
  }
}