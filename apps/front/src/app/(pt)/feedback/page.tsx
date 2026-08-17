'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { api } from '@/lib/api';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, CheckCircle2, MessageSquare, Star, Smile } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

type FeedbackReasonKey = 'jobTailoring' | 'professionalPdf' | 'detailedReport' | 'clearText' | 'other';

const followUpReasonKeys: FeedbackReasonKey[] = [
  'jobTailoring',
  'professionalPdf',
  'detailedReport',
  'clearText',
  'other',
];

function FeedbackContent() {
  const { t } = useSafeTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();

  const campaignId = searchParams.get('id') || '';
  const initialAnswer = searchParams.get('answer') || '';
  const initialType = searchParams.get('type') || '';

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submittingTestimonial, setSubmittingTestimonial] = useState(initialType === 'testimonial');
  const [error, setError] = useState<string | null>(null);

  // Testimonial form state: default unchecked for LGPD compliance.
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [comment, setComment] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [authorized, setAuthorized] = useState(false);

  // Selected answer state: initialized from query params or selected on screen.
  const [selectedAnswer, setSelectedAnswer] = useState<string>(initialAnswer);

  // Follow-up feedback state (Email 2).
  const [showFollowUp, setShowFollowUp] = useState(
    ['much_better', 'somewhat_better', 'equal', 'worse'].includes(initialAnswer)
  );
  const [selectedReason, setSelectedReason] = useState<FeedbackReasonKey | ''>('');
  const [otherReason, setOtherReason] = useState<string>('');

  useEffect(() => {
    if (!campaignId) {
      setError(t('feedback.errors.invalidCampaign'));
      return;
    }

    // Simple answers from Email 1 are submitted immediately.
    const isNps = ['much_better', 'somewhat_better', 'equal', 'worse'].includes(selectedAnswer);
    if (selectedAnswer && initialType !== 'testimonial' && !isNps && !success) {
      const submitSimpleFeedback = async () => {
        setLoading(true);
        try {
          await api.post('/email-campaigns/interact', {
            campaignId,
            answer: selectedAnswer,
          });
          setSuccess(true);
          trackEvent('feedback_submitted', {
            type: 'simple',
            rating: selectedAnswer,
            campaignId,
          });
        } catch (err) {
          console.error(err);
          setError(t('feedback.errors.simpleSubmit'));
        } finally {
          setLoading(false);
        }
      };

      submitSimpleFeedback();
    }
  }, [campaignId, selectedAnswer, initialType, success, t]);

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const finalReason = selectedReason === 'other'
        ? otherReason
        : selectedReason
          ? t(`feedback.followUp.reasons.${selectedReason}`)
          : '';
      await api.post('/email-campaigns/interact', {
        campaignId,
        answer: selectedAnswer,
        reason: finalReason || undefined,
      });
      setShowFollowUp(false);
      setSuccess(true);
      trackEvent('feedback_submitted', {
        type: 'follow_up',
        rating: selectedAnswer,
        reason: finalReason || undefined,
        campaignId,
      });
    } catch (err) {
      console.error(err);
      setError(t('feedback.errors.followUpSubmit'));
    } finally {
      setLoading(false);
    }
  };

  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError(t('feedback.errors.testimonialRequired'));
      return;
    }
    if (!authorized) {
      setError(t('feedback.errors.authorizationRequired'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/email-campaigns/interact', {
        campaignId,
        answer: 'testimonial_submitted',
        reason: JSON.stringify({
          name: name.trim() || undefined,
          role: role.trim() || undefined,
          comment: comment.trim(),
          linkedin: linkedin.trim() || undefined,
          authorized,
        }),
      });
      setSubmittingTestimonial(false);
      trackEvent('testimonial_submitted', {
        campaignId,
        hasName: Boolean(name.trim()),
        hasRole: Boolean(role.trim()),
        hasLinkedin: Boolean(linkedin.trim()),
      });
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError(t('feedback.errors.testimonialSubmit'));
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center max-w-md mx-auto my-12">
        <p className="text-sm font-semibold text-destructive mb-4">{error}</p>
        <Button variant="outline" onClick={() => router.push('/')}>
          {t('feedback.actions.backHome')}
        </Button>
      </div>
    );
  }

  if (loading && !submittingTestimonial && !showFollowUp) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Loader2 className="h-10 w-10 text-brand animate-spin mb-4" />
        <p className="text-sm text-muted-foreground font-medium">{t('feedback.loading.registering')}</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto animate-in zoom-in-95 duration-300">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 mb-6">
          <CheckCircle2 className="h-8 w-8 text-emerald-500 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold mb-2">{t('feedback.success.title')}</h2>
        <p className="text-sm text-muted-foreground mb-8">
          {t('feedback.success.description')}
        </p>
        <Button variant="brand" className="w-full h-11 font-bold" onClick={() => router.push('/')}>
          {t('feedback.actions.backToApplin')}
        </Button>
      </div>
    );
  }

  if (submittingTestimonial) {
    return (
      <div className="max-w-lg mx-auto bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm my-10 animate-in fade-in duration-500">
        <div className="flex items-center gap-2 mb-4">
          <Star className="text-brand fill-brand" size={20} />
          <h2 className="text-xl font-bold">{t('feedback.testimonial.title')}</h2>
        </div>
        <p className="text-xs text-muted-foreground mb-6">
          {t('feedback.testimonial.description')}
        </p>

        <form onSubmit={handleTestimonialSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="name" className="text-xs font-semibold">{t('feedback.testimonial.nameLabel')}</Label>
            <Input
              id="name"
              placeholder={t('feedback.testimonial.namePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white/[0.02] border-border/40"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="role" className="text-xs font-semibold">{t('feedback.testimonial.roleLabel')}</Label>
            <Input
              id="role"
              placeholder={t('feedback.testimonial.rolePlaceholder')}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="bg-white/[0.02] border-border/40"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="linkedin" className="text-xs font-semibold">{t('feedback.testimonial.linkedinLabel')}</Label>
            <Input
              id="linkedin"
              placeholder={t('feedback.testimonial.linkedinPlaceholder')}
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              className="bg-white/[0.02] border-border/40"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="comment" className="text-xs font-semibold">{t('feedback.testimonial.commentLabel')}</Label>
            <Textarea
              id="comment"
              placeholder={t('feedback.testimonial.commentPlaceholder')}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              required
              className="bg-white/[0.02] border-border/40 resize-none text-sm"
            />
          </div>

          <div className="flex items-start gap-2.5 pt-2 select-none">
            <input
              id="authorized"
              type="checkbox"
              checked={authorized}
              onChange={(e) => setAuthorized(e.target.checked)}
              className="h-4 w-4 rounded border-border/60 bg-transparent text-primary focus:ring-primary focus:ring-offset-background mt-0.5 accent-brand cursor-pointer"
            />
            <Label htmlFor="authorized" className="text-xs font-normal leading-normal text-muted-foreground cursor-pointer">
              {t('feedback.testimonial.authorizationLabel')}
            </Label>
          </div>

          <Button type="submit" disabled={loading} variant="brand" className="w-full h-12 font-bold mt-4">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {t('feedback.testimonial.submit')}
          </Button>
        </form>
      </div>
    );
  }

  if (showFollowUp) {
    return (
      <div className="max-w-md mx-auto bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm my-10 animate-in fade-in duration-500">
        <div className="flex items-center gap-2 mb-4">
          <Smile className="text-brand" size={20} />
          <h2 className="text-xl font-bold">{t('feedback.followUp.title')}</h2>
        </div>
        <p className="text-xs text-muted-foreground mb-6">
          {t('feedback.followUp.description')}
        </p>

        <form onSubmit={handleFollowUpSubmit} className="space-y-4">
          <div className="space-y-2">
            {followUpReasonKeys.map((option) => (
              <label
                key={option}
                className={`flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-white/[0.02] hover:bg-white/[0.05] transition-colors cursor-pointer text-sm font-medium ${selectedReason === option ? 'border-brand bg-brand/5' : ''}`}
              >
                <input
                  type="radio"
                  name="reason"
                  value={option}
                  checked={selectedReason === option}
                  onChange={(e) => setSelectedReason(e.target.value as FeedbackReasonKey)}
                  className="accent-brand h-4 w-4"
                />
                {t(`feedback.followUp.reasons.${option}`)}
              </label>
            ))}
          </div>

          {selectedReason === 'other' && (
            <div className="space-y-1 mt-3">
              <Label htmlFor="other" className="text-xs font-semibold">{t('feedback.followUp.otherLabel')}</Label>
              <Input
                id="other"
                placeholder={t('feedback.followUp.otherPlaceholder')}
                value={otherReason}
                onChange={(e) => setOtherReason(e.target.value)}
                className="bg-white/[0.02] border-border/40"
              />
            </div>
          )}

          <Button type="submit" disabled={loading} variant="brand" className="w-full h-11 font-bold mt-4">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {t('feedback.followUp.submit')}
          </Button>
        </form>
      </div>
    );
  }

  // If a campaign ID exists without a preselected answer, show the NPS scale.
  if (campaignId && !selectedAnswer) {
    return (
      <div className="max-w-md mx-auto bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm my-10 animate-in fade-in duration-500">
        <div className="flex items-center gap-2 mb-4">
          <Smile className="text-brand" size={20} />
          <h2 className="text-xl font-bold">{t('feedback.nps.title')}</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          {t('feedback.nps.description')}
        </p>
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full justify-start text-left h-12 hover:bg-neutral-50"
            onClick={() => {
              setSelectedAnswer('much_better');
              setShowFollowUp(true);
            }}
          >
            {t('feedback.nps.options.muchBetter')}
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start text-left h-12 hover:bg-neutral-50"
            onClick={() => {
              setSelectedAnswer('somewhat_better');
              setShowFollowUp(true);
            }}
          >
            {t('feedback.nps.options.somewhatBetter')}
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start text-left h-12 hover:bg-neutral-50"
            onClick={() => {
              setSelectedAnswer('equal');
              setShowFollowUp(true);
            }}
          >
            {t('feedback.nps.options.equal')}
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start text-left h-12 hover:bg-neutral-50"
            onClick={() => {
              setSelectedAnswer('worse');
              setShowFollowUp(true);
            }}
          >
            {t('feedback.nps.options.worse')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
      <MessageSquare size={40} className="text-muted-foreground mb-4 animate-bounce" />
      <h2 className="text-xl font-bold mb-2">{t('feedback.empty.title')}</h2>
      <p className="text-sm text-muted-foreground">
        {t('feedback.empty.description')}
      </p>
    </div>
  );
}

export default function FeedbackPage() {
  const { t } = useSafeTranslation();

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col justify-between">
      <RootHeader />
      <main className="container mx-auto px-4 pb-20 pt-32 sm:px-6 lg:px-8 flex-grow">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Loader2 className="h-10 w-10 text-brand animate-spin mb-4" />
            <p className="text-sm text-muted-foreground font-medium">{t('feedback.loading.form')}</p>
          </div>
        }>
          <FeedbackContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
