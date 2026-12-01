import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export function optionalHttpUrlValidator(control: AbstractControl): ValidationErrors | null {
  const raw = control.value;
  if (raw === null || raw === undefined) {
    return null;
  }
  const value = String(raw).trim();
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { url: true };
    }
    return null;
  } catch {
    return { url: true };
  }
}

export const latitudeValidators: ValidatorFn[] = [
  Validators.required,
  Validators.min(-90),
  Validators.max(90),
];

export const longitudeValidators: ValidatorFn[] = [
  Validators.required,
  Validators.min(-180),
  Validators.max(180),
];

export function roundCoordinate(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

export function parseCoordinateInput(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const n = typeof value === 'number' ? value : Number.parseFloat(String(value));
  return Number.isFinite(n) ? n : null;
}

export function hasTeacherCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): boolean {
  return latitude != null && longitude != null && Number.isFinite(latitude) && Number.isFinite(longitude);
}