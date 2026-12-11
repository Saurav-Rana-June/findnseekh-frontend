import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { APP_ROUTE_PATHS } from '../../core/constants/app.constants';
import { LoginModalComponent } from '../../features/auth/presentation/components/login-modal/login-modal';
import { RegisterModalComponent } from '../../features/auth/presentation/components/register-modal/register-modal';
import { TeacherProfileBannerComponent } from '../../features/auth/presentation/components/teacher-profile-banner/teacher-profile-banner';
import { AuthModalService } from '../../features/auth/presentation/state/auth-modal.service';
import { AuthStore } from '../../features/auth/presentation/state/auth.store';
import { SiteFooter } from './components/site-footer/site-footer';
import { SiteHeader } from './components/site-header/site-header';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    SiteHeader,
    SiteFooter,
    LoginModalComponent,
    RegisterModalComponent,
    TeacherProfileBannerComponent,
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  protected readonly authModal = inject(AuthModalService);
  protected readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** The profile page shows its own completion notice, so the global strip would duplicate it there. */
  protected readonly showTeacherBanner = computed(
    () =>
      this.authStore.needsTeacherProfileCompletion() &&
      !this.url().startsWith('/' + APP_ROUTE_PATHS.profile),
  );
}
