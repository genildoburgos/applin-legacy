import { validateSync } from 'class-validator';
import { CreateResumeDto } from '../dto/create-resume.dto';
import { GenerateResumeFromFileDto } from '../dto/generate-resume-from-file.dto';
import { GenerateResumeDto } from '../dto/generate-resume.dto';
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

  it('enforces 8000 chars in CreateResumeDto', () => {
    const dto = Object.assign(new CreateResumeDto(), {
      data: { summary: 'ok' },
      jobDescription: oversizedJobDescription,
    });

    const errors = validateSync(dto);
    expectMaxLengthViolation(errors);
  });

  it('enforces 8000 chars in UpdateResumeDto', () => {
    const dto = Object.assign(new UpdateResumeDto(), {
      jobDescription: oversizedJobDescription,
    });

    const errors = validateSync(dto);
    expectMaxLengthViolation(errors);
  });

  it('enforces 8000 chars in GenerateResumeDto', () => {
    const dto = Object.assign(new GenerateResumeDto(), {
      targetLanguage: 'pt',
      jobDescription: oversizedJobDescription,
    });

    const errors = validateSync(dto);
    expectMaxLengthViolation(errors);
  });

  it('enforces 8000 chars in GenerateResumeFromFileDto', () => {
    const dto = Object.assign(new GenerateResumeFromFileDto(), {
      targetLanguage: 'pt',
      jobDescription: oversizedJobDescription,
    });

    const errors = validateSync(dto);
    expectMaxLengthViolation(errors);
  });
});
