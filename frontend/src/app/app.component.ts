import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { restoreSession } from './store/auth/auth.actions';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Real Estate CRM';

  constructor(private readonly store: Store) {
    this.store.dispatch(restoreSession());
  }
}
