import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CustomAvatarComponent } from '../../../../../shared/components/custom-avatar/custom-avatar';
import {
  BreadcrumbItem,
  CustomBreadcrumb,
} from '../../../../../shared/components/custom-breadcrumb/custom-breadcrumb';
import { CustomCloseOutlinedButton } from '../../../../../shared/components/custom-close-outlined-button/custom.close.outlined.button';
import { CustomEmptyState } from '../../../../../shared/components/custom-empty-state/custom-empty-state';
import { CustomInlineAlert } from '../../../../../shared/components/custom-inline-alert/custom-inline-alert';
import { CustomModal } from '../../../../../shared/components/custom-modal/custom.modal';
import { CustomPrimaryButton } from '../../../../../shared/components/custom-primary-button/custom.primary.button';
import {
  CustomSegmentedControl,
  SegmentedOption,
} from '../../../../../shared/components/custom-segmented-control/custom-segmented-control';
import {
  CustomStatusPill,
  StatusPillVariant,
} from '../../../../../shared/components/custom-status-pill/custom.status.pill';
import { LoaderComponent } from '../../../../../shared/components/loader/loader';
import { AuthStore } from '../../../../auth/presentation/state/auth.store';
import {
  LearningRequest,
  LearningRequestStatus,
} from '../../../domain/entities/learning-request.entity';
import { RequestFilterOption, RequestsStore, RequestTab } from '../../state/requests.store';

interface StatusFilter {
  readonly value: RequestFilterOption;
  readonly label: string;
  readonly count: number;
}

const FILTER_ORDER: readonly RequestFilterOption[] = ['all', 'pending', 'accepted', 'rejected', 'cancelled'];

@Component({
  selector: 'app-requests-page',
  imports: [
    RouterLink,
    CustomAvatarComponent,
    CustomBreadcrumb,
    CustomCloseOutlinedButton,
    CustomEmptyState,
    CustomInlineAlert,
    CustomModal,
    CustomPrimaryButton,
    CustomSegmentedControl,
    CustomStatusPill,
    LoaderComponent,
  ],
  templateUrl: './requests-page.html',
  styleUrl: './requests-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestsPage implements OnInit {
  protected readonly breadcrumbs: readonly BreadcrumbItem[] = [
    { label: 'Home', route: '/' },
    { label: 'My Enquiries' },
  ];
  protected readonly store = inject(RequestsStore);
  protected readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  readonly isCancelModalOpen = signal<boolean>(false);
  readonly cancelCandidate = signal<LearningRequest | null>(null);

  readonly isTeacher = computed(() => Boolean(this.authStore.user()?.roles.includes('teacher')));

  /** Teacher viewing incoming requests (vs. anyone viewing the enquiries they sent). */
  protected readonly isReceived = computed(() => this.isTeacher() && this.store.activeTab() === 'received');

  readonly currentRequests = computed(() =>
    this.store.activeTab() === 'sent'
      ? this.store.filteredSentRequests()
      : this.store.filteredReceivedRequests(),
  );

  protected readonly tabOptions = computed<readonly SegmentedOption<RequestTab>[]>(() => [
    { value: 'sent', label: 'Sent enquiries' },
    { value: 'received', label: 'Received inbox', badge: this.store.pendingReceivedCount() },
  ]);

  /** Status chips with counts for the active tab (unfiltered list). */
  protected readonly filters = computed<readonly StatusFilter[]>(() => {
    const all =
      this.store.activeTab() === 'sent' ? this.store.sentRequests() : this.store.receivedRequests();
    return FILTER_ORDER.map((value) => ({
      value,
      label: this.getStatusLabel(value),
      count: value === 'all' ? all.length : all.filter((r) => r.status === value).length,
    }));
  });

  protected readonly emptyTitle = computed(() =>
    this.store.statusFilter() !== 'all' ? 'Nothing in this view' : 'No enquiries yet',
  );

  protected readonly emptyDescription = computed(() => {
    const filter = this.store.statusFilter();
    if (filter !== 'all') {
      return `You have no ${this.getStatusLabel(filter).toLowerCase()} enquiries.`;
    }
    return this.isReceived()
      ? 'When students send you learning requests, they will appear here.'
      : "You haven't sent any learning enquiries yet. Find a teacher to get started.";
  });

  ngOnInit(): void {
    this.store.loadAll();
    if (this.isTeacher()) {
      this.store.setActiveTab('received');
    }
  }

  protected onBack(): void {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      this.router.navigate(['/']);
    }
  }

  onTabChange(tab: RequestTab): void {
    this.store.setActiveTab(tab);
  }

  onFilterChange(filter: RequestFilterOption): void {
    this.store.setStatusFilter(filter);
  }

  openCancelModal(request: LearningRequest): void {
    this.cancelCandidate.set(request);
    this.isCancelModalOpen.set(true);
  }

  closeCancelModal(): void {
    this.isCancelModalOpen.set(false);
    this.cancelCandidate.set(null);
  }

  confirmCancel(): void {
    const candidate = this.cancelCandidate();
    if (!candidate) return;
    this.onCancel(candidate.id);
    this.closeCancelModal();
  }

  onAccept(id: number): void {
    this.store.accept(id);
  }

  onReject(id: number): void {
    this.store.reject(id);
  }

  onCancel(id: number): void {
    this.store.cancel(id);
  }

  /** "Accepted on Nov 14, 2026" — falls back to the status alone when there is no response date. */
  protected outcomeLabel(req: LearningRequest): string {
    const label = this.getStatusLabel(req.status);
    return req.respondedAt ? `${label} on ${this.formatDate(req.respondedAt)}` : label;
  }

  getStatusVariant(status: LearningRequestStatus): StatusPillVariant {
    switch (status) {
      case 'accepted':
        return 'soft';
      case 'rejected':
      case 'cancelled':
        return 'muted';
      case 'pending':
      default:
        return 'warning';
    }
  }

  getStatusLabel(status: LearningRequestStatus | RequestFilterOption): string {
    switch (status) {
      case 'all':
        return 'All';
      case 'accepted':
        return 'Accepted';
      case 'rejected':
        return 'Declined';
      case 'cancelled':
        return 'Cancelled';
      case 'pending':
      default:
        return 'Pending';
    }
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime())
      ? dateStr
      : d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
