import { Directive, ElementRef, Input, OnInit, OnChanges, SimpleChanges, Renderer2 } from '@angular/core';
import { TaskPriority } from '../../core/models/task.modal';

@Directive({
  selector: '[appHighlight]',
  standalone: true
})
export class HighlightDirective implements OnInit, OnChanges {
  @Input('appHighlight') highlightColor: string = '#f0f0f0';
  @Input() priority?: TaskPriority;
  @Input() status?: string;
  @Input() searchTerm?: string;
  @Input() content?: string;

  private priorityColors: Record<TaskPriority, string> = {
    high: '#ffebee',
    medium: '#fff3e0',
    low: '#e8f5e9'
  };

  private statusColors: Record<string, string> = {
    pending: '#fff3cd',
    'in-progress': '#cce5ff',
    completed: '#d4edda'
  };

  private originalBackground: string = '';

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    this.originalBackground = this.el.nativeElement.style.backgroundColor || '';
  }

  ngOnInit(): void {
    this.applyHighlight();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['priority'] || changes['status'] || changes['searchTerm']) {
      this.applyHighlight();
    }
  }

  private applyHighlight(): void {
    let color = this.highlightColor;

    if (this.priority) {
      color = this.priorityColors[this.priority] || color;
    } else if (this.status) {
      color = this.statusColors[this.status] || color;
    }

    // Search term highlighting
    if (this.searchTerm && this.content) {
      this.highlightSearchTerm();
      return;
    }

    // Ensure color is a string
    this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', color || this.highlightColor);
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.3s ease');
  }

  private highlightSearchTerm(): void {
    if (!this.searchTerm || !this.content) return;

    const term = this.searchTerm.toLowerCase();
    const content = this.content.toLowerCase();

    if (content.includes(term)) {
      this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', '#ffff00');
    } else {
      this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', this.originalBackground || '#f0f0f0');
    }
  }

  reset(): void {
    this.renderer.setStyle(this.el.nativeElement, 'backgroundColor', this.originalBackground || '#f0f0f0');
  }
}