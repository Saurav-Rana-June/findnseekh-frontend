import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AuthModalService } from '../../../../auth/presentation/state/auth-modal.service';
import { CustomPrimaryButton } from '../../../../../shared/components/custom-primary-button/custom.primary.button';
import { CustomStatusPill } from '../../../../../shared/components/custom-status-pill/custom.status.pill';
import { CustomTeacherSummary } from '../../../../../shared/components/custom-teacher-summary/custom-teacher-summary';
import { joinMeta, teachingModeLabel } from '../../../../../shared/utils/teacher-format.utils';
import { FeaturedTeacher } from '../../../domain/entities/home.entity';

@Component({
  selector: 'app-become-teacher-cta',
  imports: [CustomPrimaryButton, CustomStatusPill, CustomTeacherSummary],
  templateUrl: './become-teacher-cta.html',
  styleUrl: './become-teacher-cta.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BecomeTeacherCta {
  private readonly authModal = inject(AuthModalService);

  /** Sample teacher rendered as the "listing preview" card; the card is hidden when null. */
  readonly previewTeacher = input<FeaturedTeacher | null>(null);

  protected readonly modeLabel = computed(() => teachingModeLabel(this.previewTeacher()?.teachingMode));

  protected readonly meta = computed(() => {
    const teacher = this.previewTeacher();
    return teacher ? joinMeta(teacher.location, `${teacher.experienceYears} years experience`) : '';
  });

  protected openTeacherRegister(): void {
    this.authModal.openRegister('teacher');
  }
}
