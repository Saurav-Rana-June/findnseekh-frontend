import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  BreadcrumbItem,
  CustomBreadcrumb,
} from '../../../../../shared/components/custom-breadcrumb/custom-breadcrumb';
import { CustomCloseOutlinedButton } from '../../../../../shared/components/custom-close-outlined-button/custom.close.outlined.button';
import { CustomCourseCard } from '../../../../../shared/components/custom-course-card/custom-course-card';
import { CustomEmptyState } from '../../../../../shared/components/custom-empty-state/custom-empty-state';
import { CustomInlineAlert } from '../../../../../shared/components/custom-inline-alert/custom-inline-alert';
import { CustomModal } from '../../../../../shared/components/custom-modal/custom.modal';
import { CustomPrimaryButton } from '../../../../../shared/components/custom-primary-button/custom.primary.button';
import {
  CustomStatusPill,
  StatusPillVariant,
} from '../../../../../shared/components/custom-status-pill/custom.status.pill';
import { CustomTextField } from '../../../../../shared/components/custom-textfield/custom.textfield';
import { LoaderComponent } from '../../../../../shared/components/loader/loader';
import { categoryIconUrl } from '../../../../../shared/utils/teacher-format.utils';
import { AuthStore } from '../../../../auth/presentation/state/auth.store';
import {
  TeachingListing,
  TeachingListingStatus,
} from '../../../domain/entities/teaching-listing.entity';
import { ListingFilterOption, ListingsStore } from '../../state/listings.store';

interface StatusFilter {
  readonly value: ListingFilterOption;
  readonly label: string;
  readonly count: number;
}

@Component({
  selector: 'app-listings-page',
  imports: [
    CustomBreadcrumb,
    CustomCloseOutlinedButton,
    CustomCourseCard,
    CustomEmptyState,
    CustomInlineAlert,
    CustomModal,
    CustomPrimaryButton,
    CustomStatusPill,
    CustomTextField,
    LoaderComponent,
  ],
  templateUrl: './listings-page.html',
  styleUrl: './listings-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListingsPage implements OnInit {
  protected readonly store = inject(ListingsStore);
  protected readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly breadcrumbs: readonly BreadcrumbItem[] = [
    { label: 'Home', route: '/' },
    { label: 'Profile', route: '/profile' },
    { label: 'Teaching Listings' },
  ];

  readonly isTeacher = computed(() => Boolean(this.authStore.user()?.roles.includes('teacher')));

  protected readonly filters = computed<readonly StatusFilter[]>(() => [
    { value: 'all', label: 'All', count: this.store.totalCount() },
    { value: 'published', label: 'Published', count: this.store.publishedCount() },
    { value: 'draft', label: 'Drafts', count: this.store.draftCount() },
    { value: 'paused', label: 'Paused', count: this.store.pausedCount() },
  ]);

  protected readonly emptyTitle = computed(() =>
    this.store.searchQuery() || this.store.filterStatus() !== 'all'
      ? 'No listings match'
      : 'No teaching listings yet',
  );

  protected readonly emptyDescription = computed(() => {
    const query = this.store.searchQuery();
    const status = this.store.filterStatus();
    if (query) return `No classes match "${query}". Try another title or skill.`;
    if (status !== 'all') return `You have no ${this.getStatusLabel(status).toLowerCase()} classes.`;
    return 'Create your first class so nearby students can find and enquire about it.';
  });

  ngOnInit(): void {
    this.store.loadAll();
  }

  onFilterChange(status: ListingFilterOption): void {
    this.store.setFilterStatus(status);
  }

  onSearchChange(query: string): void {
    this.store.setSearchQuery(query);
  }

  protected onShowAll(): void {
    this.store.setSearchQuery('');
    this.store.setFilterStatus('all');
  }

  onBack(): void {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/profile']);
    }
  }

  onCreateNew(): void {
    this.router.navigate(['/listings', 'new']);
  }

  onEdit(listing: TeachingListing): void {
    this.router.navigate(['/listings', listing.id, 'edit']);
  }

  onToggleStatus(listing: TeachingListing): void {
    const targetStatus: TeachingListingStatus = listing.status === 'published' ? 'paused' : 'published';
    this.store.toggleListingStatus(listing.id, targetStatus);
  }

  openDeleteModal(listing: TeachingListing): void {
    this.store.openDeleteModal(listing);
  }

  closeDeleteModal(): void {
    this.store.closeDeleteModal();
  }

  confirmDelete(): void {
    this.store.confirmDelete();
  }

  protected iconFor(listing: TeachingListing): string | null {
    return categoryIconUrl(listing.categoryName);
  }

  getStatusVariant(status: TeachingListingStatus): StatusPillVariant {
    switch (status) {
      case 'published':
        return 'soft';
      case 'draft':
        return 'warning';
      case 'paused':
        return 'muted';
      case 'archived':
      default:
        return 'danger';
    }
  }

  getStatusLabel(status: TeachingListingStatus | ListingFilterOption): string {
    switch (status) {
      case 'all':
        return 'All';
      case 'published':
        return 'Published';
      case 'draft':
        return 'Draft';
      case 'paused':
        return 'Paused';
      case 'archived':
        return 'Archived';
      default:
        return 'Unknown';
    }
  }
}
