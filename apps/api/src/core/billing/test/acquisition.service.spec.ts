import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import { classifyAttributionSource } from '../../../common/shared/attribution-classification';
import { AcquisitionService } from '../acquisition.service';

describe('AcquisitionService', () => {
  const dynamoClientMock = {
    send: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.TABLE_RESUMES = 'resumes';
    process.env.TABLE_TRANSACTIONS = 'transactions';
    jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('aggregates acquisition without duplicate generations and counts revenue only for approved sales', async () => {
    dynamoClientMock.send.mockImplementation((command: ScanCommand) => {
      if (command.input.TableName === 'resumes') {
        return Promise.resolve({
          Items: [
            {
              id: 'resume-1',
              candidateId: 'cand-1',
              createdAt: 1_699_999_000_000,
              firstTouch: {
                utm_source: 'telegram',
                utm_campaign: 'story_publico_geral',
                utm_content: 'texto_principal',
                landingPage: '/curriculo-com-ia',
                initialUrl: 'https://applin.com.br/curriculo-com-ia',
                capturedAt: '2026-07-27T12:00:00.000Z',
                trafficType: 'utm',
              },
              lastTouch: {
                utm_source: 'telegram',
                utm_campaign: 'story_publico_geral',
                utm_content: 'texto_principal',
                landingPage: '/curriculo-com-ia',
                initialUrl: 'https://applin.com.br/curriculo-com-ia',
                capturedAt: '2026-07-27T12:00:00.000Z',
                trafficType: 'utm',
              },
            },
            {
              id: 'resume-1',
              candidateId: 'cand-1',
              createdAt: 1_699_999_000_000,
            },
            {
              id: 'resume-2',
              candidateId: 'cand-2',
              createdAt: 1_699_999_000_000,
            },
          ],
        });
      }

      return Promise.resolve({
        Items: [
          {
            paymentId: 'ord-1',
            resumeId: 'resume-1',
            status: 'APPROVED_CREDITED',
            amount: 19,
            createdAt: 1_699_999_500_000,
          },
          {
            paymentId: 'ord-2',
            resumeId: 'resume-2',
            status: 'PENDING',
            amount: 19,
            createdAt: 1_699_999_600_000,
          },
        ],
      });
    });

    const service = new AcquisitionService(dynamoClientMock as never);
    const result = await service.getAcquisition(7);

    expect(result.days).toBe(7);
    expect(result.summary.totalGenerations).toBe(2);
    expect(result.summary.identifiedGenerations).toBe(1);
    expect(result.summary.unattributedGenerations).toBe(1);
    expect(result.summary.checkouts).toBe(2);
    expect(result.summary.approvedSales).toBe(1);
    expect(result.summary.revenue).toBe(19);
    expect(result.summary.generationToSaleConversion).toBe(0.5);
    expect(result.bySource).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'Telegram',
          generations: 1,
          checkouts: 1,
          sales: 1,
          revenue: 19,
        }),
        expect.objectContaining({
          source: 'Desconhecido / não capturado',
          generations: 1,
          checkouts: 1,
          sales: 0,
          revenue: 0,
        }),
      ]),
    );
    expect(result.byCampaign).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'telegram',
          campaign: 'story_publico_geral',
          content: 'texto_principal',
          generations: 1,
          sales: 1,
        }),
      ]),
    );
  });

  it('prioritizes last touch over legacy fields and first touch for source classification', () => {
    const source = classifyAttributionSource({
      utmSource: 'legacy_google',
      firstTouch: {
        utm_source: 'telegram',
        landingPage: '/curriculo-com-ia',
        initialUrl: 'https://applin.com.br/curriculo-com-ia?utm_source=telegram',
        capturedAt: '2026-07-27T10:00:00.000Z',
        trafficType: 'utm',
      },
      lastTouch: {
        utm_source: 'linkedin',
        landingPage: '/lp/linkedin',
        initialUrl: 'https://applin.com.br/lp/linkedin?utm_source=linkedin',
        capturedAt: '2026-07-27T11:00:00.000Z',
        trafficType: 'utm',
      },
    });

    expect(source).toBe('Linkedin');
  });

  it('uses last touch before legacy fields when grouping acquisition campaigns', async () => {
    dynamoClientMock.send.mockImplementation((command: ScanCommand) => {
      if (command.input.TableName === 'resumes') {
        return Promise.resolve({
          Items: [
            {
              id: 'resume-conflict',
              candidateId: 'cand-conflict',
              createdAt: 1_699_999_000_000,
              firstTouch: {
                utm_source: 'telegram',
                utm_campaign: 'first_campaign',
                utm_content: 'first_content',
                landingPage: '/curriculo-com-ia',
                initialUrl: 'https://applin.com.br/curriculo-com-ia?utm_source=telegram',
                capturedAt: '2026-07-27T10:00:00.000Z',
                trafficType: 'utm',
              },
              lastTouch: {
                utm_source: 'linkedin',
                utm_campaign: 'last_campaign',
                utm_content: 'last_content',
                landingPage: '/lp/linkedin',
                initialUrl: 'https://applin.com.br/lp/linkedin?utm_source=linkedin',
                capturedAt: '2026-07-27T11:00:00.000Z',
                trafficType: 'utm',
              },
            },
          ],
        });
      }

      return Promise.resolve({
        Items: [
          {
            paymentId: 'ord-conflict',
            resumeId: 'resume-conflict',
            status: 'APPROVED_CREDITED',
            amount: 19,
            utmSource: 'legacy_google',
            utmCampaign: 'legacy_campaign',
            utmContent: 'legacy_content',
            createdAt: 1_699_999_500_000,
            firstTouch: {
              utm_source: 'telegram',
              utm_campaign: 'first_campaign',
              utm_content: 'first_content',
              landingPage: '/curriculo-com-ia',
              initialUrl: 'https://applin.com.br/curriculo-com-ia?utm_source=telegram',
              capturedAt: '2026-07-27T10:00:00.000Z',
              trafficType: 'utm',
            },
            lastTouch: {
              utm_source: 'linkedin',
              utm_campaign: 'last_campaign',
              utm_content: 'last_content',
              landingPage: '/lp/linkedin',
              initialUrl: 'https://applin.com.br/lp/linkedin?utm_source=linkedin',
              capturedAt: '2026-07-27T11:00:00.000Z',
              trafficType: 'utm',
            },
          },
        ],
      });
    });

    const service = new AcquisitionService(dynamoClientMock as never);
    const result = await service.getAcquisition(30);

    expect(result.bySource).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'Linkedin',
          generations: 1,
          checkouts: 1,
          sales: 1,
          revenue: 19,
        }),
      ]),
    );
    expect(result.byCampaign).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'linkedin',
          campaign: 'last_campaign',
          content: 'last_content',
          generations: 1,
          sales: 1,
        }),
      ]),
    );
    expect(result.byCampaign).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'legacy_google',
          campaign: 'legacy_campaign',
        }),
      ]),
    );
  });
});
