import { validateSync } from 'class-validator';
import { UpdateResumeDto } from '../dto/update-resume.dto';
import {
  JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  MAX_JOB_DESCRIPTION_LENGTH,
} from '../resume-validation.constants';

describe('Resume DTO - jobDescription validation', () => {
  const oversizedJobDescription = 'x'.repeat(MAX_JOB_DESCRIPTION_LENGTH + 1);

  function expectMaxLengthViolation(errors: ReturnType<typeof validateSync>) {
    const jobDescriptionError = errors.find(
      (error) => error.property === 'jobDescription',
    );

    expect(jobDescriptionError).toBeDefined();
    expect(Object.values(jobDescriptionError?.constraints ?? {})).toContain(
      JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
    );
  }

  it('enforces 8000 chars in UpdateResumeDto', () => {
    const dto = Object.assign(new UpdateResumeDto(), {
      jobDescription: oversizedJobDescription,
    });

    const errors = validateSync(dto);
    expectMaxLengthViolation(errors);
  });
});
