import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CustomHowItWorksStepTile } from '../../../../../shared/components/custom-how-it-works-step-tile/custom-how-it-works-step-tile';
import { CustomStatusPill } from '../../../../../shared/components/custom-status-pill/custom.status.pill';
import { CustomTeacherSummary } from '../../../../../shared/components/custom-teacher-summary/custom-teacher-summary';
import {
  cityOf,
  hourlyRateLabel,
  joinMeta,
  teachingModeLabel,
} from '../../../../../shared/utils/teacher-format.utils';
import { FeaturedTeacher, HowItWorksStep } from '../../../domain/entities/home.entity';

@Component({
  selector: 'app-how-it-works-section',
  imports: [CustomHowItWorksStepTile, CustomStatusPill, CustomTeacherSummary],
  templateUrl: './how-it-works-section.html',
  styleUrl: './how-it-works-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HowItWorksSection {
  readonly steps = input.required<readonly HowItWorksStep[]>();
  /** Teachers used in the "Compare" / "Enquire" mini screens (first two are shown). */
  readonly previewTeachers = input<readonly FeaturedTeacher[]>([]);

  protected readonly enquiryTeacher = computed<FeaturedTeacher | null>(
    () => this.previewTeachers()[0] ?? null,
  );

  protected readonly enquiryFirstName = computed(
    () => this.enquiryTeacher()?.name.split(' ')[0] ?? 'there',
  );

  /** Search mini screen mirrors the first preview teacher's skill and city. */
  protected readonly sampleSearch = computed(() => {
    const teacher = this.enquiryTeacher();
    return {
      skill: teacher?.skills?.[0] ?? teacher?.category ?? 'Guitar',
      city: teacher ? cityOf(teacher.location) : 'Noida',
      results: '14 teachers',
    };
  });

  protected compareMeta(teacher: FeaturedTeacher): string {
    return joinMeta(`${teacher.experienceYears} yrs`, teachingModeLabel(teacher.teachingMode));
  }

  protected rateLabel(teacher: FeaturedTeacher): string {
    return hourlyRateLabel(teacher.hourlyRate) ?? '';
  }
}
