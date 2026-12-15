import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { BreadcrumbItem, CustomBreadcrumb } from '../../../../../shared/components/custom-breadcrumb/custom-breadcrumb';
import { CustomDropdown, CustomDropdownOption } from '../../../../../shared/components/custom-dropdown/custom-dropdown';
import { CustomEmptyState } from '../../../../../shared/components/custom-empty-state/custom-empty-state';
import { CustomPagination } from '../../../../../shared/components/custom-pagination/custom.pagination';
import { CustomPrimaryButton } from '../../../../../shared/components/custom-primary-button/custom.primary.button';
import {
  CustomSegmentedControl,
  SegmentedOption,
} from '../../../../../shared/components/custom-segmented-control/custom-segmented-control';
import { CustomSearchBar } from '../../../../../shared/components/custom-search-bar/custom-search-bar';
import { CustomStatusPill } from '../../../../../shared/components/custom-status-pill/custom.status.pill';
import {
  CustomTeacherCard,
  TeacherCardData,
  TeachingMode,
} from '../../../../../shared/components/custom-teacher-card/custom-teacher-card';
import { teachingModeLabel } from '../../../../../shared/utils/teacher-format.utils';
import { TeacherSortOption } from '../../../domain/entities/teacher.entity';
import { TeachersStore } from '../../state/teachers.store';

@Component({
  selector: 'app-teacher-list-page',
  imports: [
    CustomBreadcrumb,
    CustomTeacherCard,
    CustomSearchBar,
    CustomDropdown,
    CustomPagination,
    CustomPrimaryButton,
    CustomStatusPill,
    CustomEmptyState,
    CustomSegmentedControl,
  ],
  templateUrl: './teacher-list-page.html',
  styleUrl: './teacher-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherListPage implements OnInit {
  protected readonly breadcrumbs: readonly BreadcrumbItem[] = [
    { label: 'Home', route: '/' },
    { label: 'Teachers' },
  ];
  protected readonly store = inject(TeachersStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // Local form inputs
  protected readonly localSkill = signal<string>('');
  protected readonly localLocation = signal<string>('');

  // Pagination state
  protected readonly currentPage = signal<number>(1);
  protected readonly pageSize = signal<number>(9);

  // Filters drawer toggle
  protected readonly showFilterDrawer = signal<boolean>(false);

  // Sliced teachers for current page display
  protected readonly displayedTeachers = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.store.filteredTeachers().slice(start, start + this.pageSize());
  });

  protected readonly activeCategoryLabel = computed(() => {
    const id = this.store.selectedCategory();
    return id === 'all' ? null : (this.store.categories.find((c) => c.id === id)?.label ?? id);
  });

  protected readonly activeModeLabel = computed(() => {
    const mode = this.store.selectedMode();
    return mode === 'all' ? null : teachingModeLabel(mode);
  });

  protected readonly radiusLabel = computed(() => `Within ${this.store.radiusKm()} km`);

  protected readonly emptyTitle = computed(() =>
    this.store.nearMeStatus() === 'locating'
      ? 'Finding teachers near you…'
      : 'No teachers match your search',
  );

  protected readonly emptyDescription = computed(() => {
    const near = this.store.nearMeStatus();
    if (near === 'locating') {
      return 'Allow location access in your browser to see teachers close to you.';
    }
    if (near === 'unavailable') {
      return 'Near me needs your location. Allow location access in your browser, or turn off Near me.';
    }
    if (near === 'active') {
      return `No teachers have set a location within ${this.store.radiusKm()} km of you yet. Try a larger distance or turn off Near me.`;
    }
    const term = this.store.searchQuery() || this.store.locationQuery() || 'your current filters';
    return `We couldn't find any teachers matching "${term}". Check the spelling, reset some filters, or explore all categories.`;
  });

  protected readonly modeOptions: readonly SegmentedOption<TeachingMode | 'all'>[] = [
    { value: 'all', label: 'All' },
    { value: 'online', label: 'Online' },
    { value: 'offline', label: 'In person' },
  ];

  protected readonly experienceOptions: readonly CustomDropdownOption<number>[] = [
    { value: 0, label: 'Any Experience', hint: 'All levels' },
    { value: 3, label: '3+ Years', hint: 'Intermediate' },
    { value: 5, label: '5+ Years', hint: 'Experienced' },
    { value: 8, label: '8+ Years', hint: 'Senior' },
    { value: 10, label: '10+ Years', hint: 'Master' },
  ];

  protected readonly radiusOptions: readonly CustomDropdownOption<number>[] = [
    { value: 1, label: '1 km', hint: 'Walking' },
    { value: 5, label: '5 km', hint: 'Nearby' },
    { value: 10, label: '10 km', hint: 'Default' },
    { value: 25, label: '25 km', hint: 'Across town' },
    { value: 50, label: '50 km', hint: 'Region' },
  ];

  protected readonly sortOptions: readonly CustomDropdownOption<TeacherSortOption>[] = [
    { value: 'recommended', label: 'Recommended', hint: 'Best match' },
    { value: 'rating', label: 'Highest Rated', hint: 'Top score' },
    { value: 'experience', label: 'Most Experienced', hint: 'Years' },
    { value: 'price-asc', label: 'Price: Low to High', hint: 'Lowest' },
    { value: 'price-desc', label: 'Price: High to Low', hint: 'Highest' },
  ];

  ngOnInit(): void {
    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const skill = params['skill'] ?? '';
        const location = params['location'] ?? '';
        const category = params['category'];
        const mode = params['mode'];

        this.localSkill.set(skill);
        this.localLocation.set(location);

        this.store.initFromQueryParams({
          skill,
          location,
          category,
          mode,
        });
      });
  }

  protected onSearchSubmit(): void {
    this.currentPage.set(1);
    this.store.setSearchQuery(this.localSkill());
    this.store.setLocationQuery(this.localLocation());
    this.updateUrlParams();
  }

  protected onCategorySelect(categoryId: string): void {
    this.currentPage.set(1);
    this.store.setSelectedCategory(categoryId);
    this.updateUrlParams();
  }

  protected onModeSelect(mode: TeachingMode | 'all'): void {
    this.currentPage.set(1);
    this.store.setSelectedMode(mode);
    this.updateUrlParams();
  }

  protected onExperienceChange(value: number): void {
    this.currentPage.set(1);
    this.store.setSelectedExperience(value);
  }

  protected onSortChange(value: TeacherSortOption): void {
    this.currentPage.set(1);
    this.store.setSortBy(value);
  }

  protected onToggleNearMe(): void {
    this.currentPage.set(1);
    this.store.setNearMe(!this.store.nearMe());
  }

  protected onRadiusChange(radiusKm: number): void {
    this.currentPage.set(1);
    this.store.setRadiusKm(radiusKm);
  }

  protected onPageChange(page: number): void {
    this.currentPage.set(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  protected toggleFilterDrawer(): void {
    this.showFilterDrawer.update((v) => !v);
  }

  protected onResetFilters(): void {
    this.localSkill.set('');
    this.localLocation.set('');
    this.currentPage.set(1);
    this.showFilterDrawer.set(false);
    this.store.resetFilters();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
    });
  }

  protected onClearSkill(): void {
    this.localSkill.set('');
    this.currentPage.set(1);
    this.store.setSearchQuery('');
    this.updateUrlParams();
  }

  protected onClearLocation(): void {
    this.localLocation.set('');
    this.currentPage.set(1);
    this.store.setLocationQuery('');
    this.updateUrlParams();
  }

  protected onViewTeacherProfile(teacher: TeacherCardData): void {
    this.router.navigate(['/teachers', teacher.id]);
  }

  private updateUrlParams(): void {
    const queryParams: Record<string, string | null> = {
      skill: this.store.searchQuery() || null,
      location: this.store.locationQuery() || null,
      category: this.store.selectedCategory() !== 'all' ? this.store.selectedCategory() : null,
      mode: this.store.selectedMode() !== 'all' ? this.store.selectedMode() : null,
    };

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
    });
  }
}
