import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { of } from 'rxjs';

export const notFoundResolver: ResolveFn<any> = () => {
  // You could fetch some data here if needed
  // For a 404 page, we usually don't need to fetch anything
  return of({ message: 'Page not found' });
};