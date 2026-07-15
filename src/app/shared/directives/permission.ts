import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { AuthService } from '../../core/services/auth';

@Directive({
  selector: '[appPermission]',
  standalone: true
})
export class PermissionDirective implements OnInit, OnChanges {
  @Input('appPermission') permission: string = '';
  @Input('appPermissionElse') elseTemplate?: TemplateRef<any>;
  @Input('appPermissionRoles') roles: string[] = [];

  private hasView = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.updateView();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['permission'] || changes['roles']) {
      this.updateView();
    }
  }

  private updateView(): void {
    const hasPermission = this.checkPermission();
    
    if (hasPermission && !this.hasView) {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasPermission && this.hasView) {
      this.viewContainer.clear();
      if (this.elseTemplate) {
        this.viewContainer.createEmbeddedView(this.elseTemplate);
      }
      this.hasView = false;
    } else if (!hasPermission && !this.hasView && this.elseTemplate) {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(this.elseTemplate);
    }
  }

  private checkPermission(): boolean {
    const user = this.authService.currentUser();
    
    if (!user) return false;
    
    // Check specific permission
    if (this.permission) {
      // Check role-based permission
      if (this.permission.startsWith('role:')) {
        const requiredRole = this.permission.replace('role:', '');
        return user.role === requiredRole;
      }
      
      // Check action-based permission
      switch (this.permission) {
        case 'create:task':
          return user.role === 'admin';
        case 'edit:task':
          return user.role === 'admin';
        case 'delete:task':
          return user.role === 'admin';
        case 'view:all':
          return user.role === 'admin';
        default:
          return true;
      }
    }
    
    // Check roles array
    if (this.roles.length > 0) {
      return this.roles.includes(user.role);
    }
    
    return true;
  }
}