import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';


@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  imports: [RouterLink],
  styleUrls: ['./header.css']
})
export class HeaderComponent {
  private router = inject(Router);
  constructor() {}

  navigateToCart() {
    this.router.navigate(['/cart']);
  }
  cartItemCount() {
    // Implement your logic to get the cart item count
    return 5;
  }
}
