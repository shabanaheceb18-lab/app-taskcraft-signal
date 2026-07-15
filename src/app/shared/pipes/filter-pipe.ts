import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../../core/models/task.modal';

@Pipe({
  name: 'filterTasks',
  standalone: true,
  pure: true
})
export class FilterPipe implements PipeTransform {
  transform(tasks: Task[], filter: {
    status?: string;
    priority?: string;
    searchTerm?: string;
  } = {}): Task[] {
    if (!tasks || tasks.length === 0) return tasks;

    return tasks.filter(task => {
      let matches = true;

      if (filter.status) {
        matches = matches && task.status === filter.status;
      }

      if (filter.priority) {
        matches = matches && task.priority === filter.priority;
      }

      if (filter.searchTerm) {
        const term = filter.searchTerm.toLowerCase();
        matches = matches && (
          task.title.toLowerCase().includes(term) ||
          task.description.toLowerCase().includes(term) ||
          task.assignedTo.toLowerCase().includes(term)
        );
      }

      return matches;
    });
  }
}