import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CustomPrimaryButton } from '../custom-primary-button/custom.primary.button';
import { CustomTextField } from '../custom-textfield/custom.textfield';
import { roundCoordinate } from '../../validators/teacher-location.validators';

@Component({
  selector: 'app-teacher-location-coordinates',
  imports: [ReactiveFormsModule, CustomTextField, CustomPrimaryButton],
  templateUrl: './teacher-location-coordinates.html',
  styleUrl: './teacher-location-coordinates.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherLocationCoordinatesComponent {
  readonly latitudeControl = input.required<FormControl<number | null>>();
  readonly longitudeControl = input.required<FormControl<number | null>>();
  readonly googleMapLinkControl = input.required<FormControl<string>>();
  readonly compact = input<boolean>(false);
  /**
   * `card` (default): tinted standalone card (sign-up step).
   * `plain`: no card chrome — a divider-separated sub-section inside a parent form card (profile page).
   */
  readonly appearance = input<'card' | 'plain'>('card');

  private readonly platformId = inject(PLATFORM_ID);

  protected readonly geoLoading = signal(false);
  protected readonly geoError = signal<string | null>(null);
  protected readonly geoSuccess = signal(false);

  protected readonly coordinatesPreview = computed(() => {
    const lat = this.latitudeControl().value;
    const lng = this.longitudeControl().value;
    if (lat == null || lng == null) {
      return null;
    }
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  });

  protected enableCurrentLocation(): void {
    this.geoError.set(null);
    this.geoSuccess.set(false);

    if (!isPlatformBrowser(this.platformId)) {
      this.geoError.set('Location is only available in the browser.');
      return;
    }

    if (!navigator.geolocation) {
      this.geoError.set('Your browser does not support geolocation.');
      return;
    }

    this.geoLoading.set(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = roundCoordinate(position.coords.latitude);
        const lng = roundCoordinate(position.coords.longitude);
        this.latitudeControl().setValue(lat);
        this.longitudeControl().setValue(lng);
        this.latitudeControl().markAsDirty();
        this.longitudeControl().markAsDirty();
        this.geoLoading.set(false);
        this.geoSuccess.set(true);
      },
      (error) => {
        this.geoLoading.set(false);
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. Enter latitude and longitude manually.'
            : error.code === error.POSITION_UNAVAILABLE
              ? 'Could not detect your position. Try again or enter coordinates manually.'
              : error.code === error.TIMEOUT
                ? 'Location request timed out. Try again.'
                : 'Could not get your location. Enter coordinates manually.';
        this.geoError.set(message);
      },
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 60_000 },
    );
  }
}