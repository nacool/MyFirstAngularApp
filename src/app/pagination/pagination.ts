import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { computed } from '@angular/core';

@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav>
      <ul class="pagination">
        <li class="page-item" [class.disabled]="currentPage() === 1">
          <a class="page-link" (click)="goToPage(currentPage() - 1)">Previous</a>
        </li>
        @for(page of totalPagesArray(); track page) {
          <li class="page-item" [class.active]="page === currentPage()">
            <a class="page-link" (click)="goToPage(page)">{{ page }}</a>
          </li>
        }
        <li class="page-item" [class.disabled]="currentPage() === totalPages()">
          <a class="page-link" (click)="goToPage(currentPage() + 1)">Next</a>
        </li>
      </ul>
    </nav>
  `,
})
export class PaginationComponent {
  currentPage = input(1);
  totalPages = input.required<number>();
  pageChanged = output<number>();

  totalPagesArray = computed(() => {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  });

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChanged.emit(page);
    }
  }
}