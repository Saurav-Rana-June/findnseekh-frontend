import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { filter, Subscription } from 'rxjs';
import { LocationService } from '../../../../core/services/location.service';
import { ComboOption } from '../../../../shared/components/combo-field/combo-field';
import {
  FeaturedTeacher,
  GeoPoint,
  HomeOverview,
  HowItWorksStep,
  SkillCategory,
  SkillSuggestion,
  TeacherSearchQuery,
} from '../../domain/entities/home.entity';
import { GetHomeOverviewUseCase } from '../../domain/use-cases/get-home-overview.use-case';

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

function sameGeoPoint(a: GeoPoint | null | undefined, b: GeoPoint | null | undefined): boolean {
  if (!a || !b) {
    return a === b;
  }
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

@Injectable()
export class HomeStore {
  private readonly getHomeOverview = inject(GetHomeOverviewUseCase);
  private readonly destroyRef = inject(DestroyRef);
  private readonly locationService = inject(LocationService);

  /**
   * The student's position rounded to ~1 km: precise enough to rank nearby
   * teachers, coarse enough to not send an exact address and to share cache.
   */
  private readonly nearPoint = computed<GeoPoint | null>(
    () => {
      const coords = this.locationService.coordinates();
      return coords
        ? { latitude: roundCoord(coords.latitude), longitude: roundCoord(coords.longitude) }
        : null;
    },
    { equal: sameGeoPoint },
  );
  private requestedNear: GeoPoint | null | undefined = undefined;
  private overviewSub?: Subscription;

  /** True when recommendations are ranked around the student's location. */
  readonly nearYou = computed(() => this.nearPoint() !== null);

  private readonly _overview = signal<HomeOverview>({
    popularSkills: [],
    locationSuggestions: [],
    skillSuggestions: [],
    categories: [],
    featuredTeachers: [],
    steps: [],
  });

  private readonly _searchQuery = signal<TeacherSearchQuery>({
    location: '',
    skill: '',
  });

  private readonly _isLoading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly popularSkills = computed<readonly SkillSuggestion[]>(
    () => this._overview().popularSkills,
  );
  readonly categories = computed<readonly SkillCategory[]>(() => this._overview().categories);
  readonly steps = computed<readonly HowItWorksStep[]>(() => this._overview().steps);
  readonly searchQuery = this._searchQuery.asReadonly();

  readonly locationOptions = computed<readonly ComboOption[]>(() =>
    this._overview().locationSuggestions.map((loc) => ({
      value: loc.city,
      hint: loc.region,
    })),
  );

  readonly skillOptions = computed<readonly ComboOption[]>(() => {
    const categories = this._overview().categories;
    const categoryName = (id: string) => categories.find((c) => c.id === id)?.title ?? '';

    return [
      ...categories.map((c) => ({ value: c.title, hint: 'Category' })),
      ...this._overview().skillSuggestions.map((s) => ({
        value: s.label,
        hint: categoryName(s.category),
      })),
    ];
  });

  /** Two teachers featured on the hero map card stack. */
  readonly heroTeachers = computed<readonly FeaturedTeacher[]>(() =>
    this._overview().featuredTeachers.slice(0, 2),
  );

  /** Sample teacher for the become-a-teacher "listing preview" card. */
  readonly listingPreviewTeacher = computed<FeaturedTeacher | null>(() => {
    const teachers = this._overview().featuredTeachers;
    return teachers[2] ?? teachers[0] ?? null;
  });

  readonly featuredTeachers = computed<readonly FeaturedTeacher[]>(() => {
    const teachers = this._overview().featuredTeachers;
    const { location, skill } = this._searchQuery();
    const locTerm = location.trim().toLowerCase();
    const skillTerm = skill.trim().toLowerCase();

    if (!locTerm && !skillTerm) {
      return teachers;
    }

    return teachers.filter((teacher) => {
      const matchesLocation = !locTerm || teacher.location.toLowerCase().includes(locTerm);
      const matchesSkill =
        !skillTerm ||
        teacher.category.toLowerCase().includes(skillTerm) ||
        teacher.specialty.toLowerCase().includes(skillTerm) ||
        teacher.name.toLowerCase().includes(skillTerm);
      return matchesLocation && matchesSkill;
    });
  });

  constructor() {
    this.loadOverview();
    // Location usually arrives after the first load (permission prompt): reload
    // so recommendations become the best-rated teachers near the student.
    toObservable(this.nearPoint)
      .pipe(
        filter((point) => !sameGeoPoint(point, this.requestedNear)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.loadOverview());
  }

  loadOverview(): void {
    const near = this.nearPoint();
    this.requestedNear = near;
    this.overviewSub?.unsubscribe();
    this._isLoading.set(true);
    this._error.set(null);
    this.overviewSub = this.getHomeOverview
      .execute(near)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (overview) => {
          this._overview.set(overview);
          this._isLoading.set(false);
        },
        error: (err) => {
          this._error.set(err?.message || 'Failed to load home page data');
          this._isLoading.set(false);
        },
      });
  }

  updateSearch(query: TeacherSearchQuery): void {
    this._searchQuery.set(query);
  }

  selectSkill(skill: string): void {
    this._searchQuery.update((current) => ({
      ...current,
      skill,
    }));
  }

  clearSearch(): void {
    this._searchQuery.set({ location: '', skill: '' });
  }
}
