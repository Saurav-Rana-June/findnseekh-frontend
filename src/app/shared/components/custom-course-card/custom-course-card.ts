import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import {
  CustomButtonSize,
  CustomButtonVariant,
  CustomPrimaryButton,
} from '../custom-primary-button/custom.primary.button';
import {
  CustomStatusPill,
  StatusPillVariant,
} from '../custom-status-pill/custom.status.pill';
import { TeachingMode } from '../custom-teacher-card/custom-teacher-card';

export interface CourseCardData {
  readonly id: number;
  readonly title: string;
  readonly description: string;
  readonly level: string;
  readonly priceAmount: number;
  readonly currency?: string;
  readonly priceUnit?: string;
  readonly teachingMode: TeachingMode;
  readonly city?: string | null;
  readonly area?: string | null;
  readonly categoryName?: string;
  readonly status?: string;
}

/**
 * Reusable Course / Class Card component matching FindnSeekh design system
 * and the card UI used on the Teaching Listings page.
 * Features title, bulleted metadata (category, level, mode, location), description,
 * formatted price on left, and action button on right.
 */
@Component({
  selector: 'app-custom-course-card',
  standalone: true,
  imports: [CustomPrimaryButton, CustomStatusPill],
  templateUrl: './custom-course-card.html',
  styleUrl: './custom-course-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'course-card-host',
    '[class.is-selected]': 'isSelected()',
  },
})
export class CustomCourseCard {
  readonly course = input.required<CourseCardData>();
  readonly isSelected = input<boolean>(false);
  readonly actionLabel = input<string>('Send Enquiry');
  readonly selectedLabel = input<string>('Send Enquiry');
  readonly actionVariant = input<CustomButtonVariant>('primary');
  readonly showAction = input<boolean>(true);
  readonly badgeLabel = input<string>('');
  readonly badgeVariant = input<StatusPillVariant>('surface');
  /** `side`: badge beside the title (listings dashboard). `top`: eyebrow badge above it (profile). */
  readonly badgePosition = input<'side' | 'top'>('side');
  readonly actionSize = input<CustomButtonSize>('sm');
  /** Optional category glyph shown in a sage tile before the title (teacher's own listings). */
  readonly iconSrc = input<string | null>(null);
  /** When true, the actions area is the projected `[course-actions]` content. */
  readonly customActions = input<boolean>(false);
  /** Optional price string. Falls back to the built-in currency formatter. */
  readonly priceLabel = input<string>('');

  readonly enquire = output<CourseCardData>();

  protected readonly modeFormatted = computed(() => {
    const m = this.course().teachingMode;
    switch (m) {
      case 'online':
        return 'Online';
      case 'offline':
        return 'In-Person';
      case 'both':
      default:
        return 'Online & In-Person';
    }
  });

  protected readonly levelFormatted = computed(() => {
    const lvl = this.course().level || 'All Levels';
    return lvl.replace(/_/g, ' ');
  });

  /** "₹1,050" — the unit is rendered separately in a muted style. */
  protected readonly priceValue = computed(() => {
    const c = this.course();
    const curr = c.currency === 'USD' ? '$' : '₹';
    return `${curr}${c.priceAmount.toLocaleString('en-IN')}`;
  });

  protected onActionClick(): void {
    this.enquire.emit(this.course());
  }
}
