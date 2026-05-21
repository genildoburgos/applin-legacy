'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  HelpCircle,
  LogOut,
  MoreHorizontal,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Wallet,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useResumeListUiStore } from '@/store/resumeListUiStore';
import { useEditorHeaderStore } from '@/store/editorHeaderStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/brand/Logo';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET, type ThemePreference } from '@/lib/theme';
import { ALL_TEMPLATES } from '@/components/curriculos/PaywallGuard';
import { TemplatePickerModal } from '@/components/curriculos/TemplatePickerModal';

const GENERATION_STEPS = [
  'Entendemos a vaga',
  'Usamos seu Perfil Base',
  'Adaptamos sem inventar',
  'Voce revisa e decide',
] as const;

export function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();

  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const logout = useAuthStore((s) => s.logout);
  const searchTerm = useResumeListUiStore((s) => s.searchTerm);
  const setSearchTerm = useResumeListUiStore((s) => s.setSearchTerm);
  const editorActions = useEditorHeaderStore((s) => s.actions);

  const { theme, setTheme } = useTheme();

  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [mobileEditorMenuOpen, setMobileEditorMenuOpen] = useState(false);
  const [mobileStepsOpen, setMobileStepsOpen] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

  const accountMenuRef = useRef<HTMLDivElement>(null);
  const mobileEditorMenuRef = useRef<HTMLDivElement>(null);
  const mobileStepsMenuRef = useRef<HTMLDivElement>(null);

  const isResumeListRoute = pathname === '/app/resumes';
  const isFocusModeRoute = pathname.startsWith('/app/resumes/') && !pathname.endsWith('/new');
  const isGenerationRoute = pathname === '/app/resumes/new';
  const isAccountRoute = pathname.startsWith('/app/account');

  const ThemeIcon = theme === THEME_PRESET.OBSIDIAN ? Moon : Sun;
  const themeLabel = theme === THEME_PRESET.OBSIDIAN ? 'Obsidian' : 'Claro';
  const firstName = user?.nome ? user.nome.split(' ')[0] : 'Conta';
  const creditsLabel = `${credits} ${credits === 1 ? 'credito' : 'creditos'}`;

  const cycleTheme = () => {
    const nextTheme: ThemePreference =
      theme === THEME_PRESET.OBSIDIAN ? THEME_PRESET.LIGHT : THEME_PRESET.OBSIDIAN;
    setTheme(nextTheme);
  };

  const getInitials = (name?: string, email?: string) => {
    if (name) return name.substring(0, 2).toUpperCase();
    if (email) return email.substring(0, 2).toUpperCase();
    return 'US';
  };
  const avatarInitials = getInitials(user?.nome, user?.email);
  const avatarAlt = `Avatar de ${firstName}`;

  const handleTemplateChange = async (template: string) => {
    if (!editorActions) return;

    if (editorActions.onTemplateAttempt) {
      const isAllowed = await editorActions.onTemplateAttempt(template);
      if (!isAllowed) return;
    }

    editorActions.onTemplateChange(template);
  };

  useEffect(() => {
    if (!isAccountMenuOpen && !mobileEditorMenuOpen && !mobileStepsOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (isAccountMenuOpen && !accountMenuRef.current?.contains(target)) {
        setIsAccountMenuOpen(false);
      }
      if (mobileEditorMenuOpen && !mobileEditorMenuRef.current?.contains(target)) {
        setMobileEditorMenuOpen(false);
      }
      if (mobileStepsOpen && !mobileStepsMenuRef.current?.contains(target)) {
        setMobileStepsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
        setMobileEditorMenuOpen(false);
        setMobileStepsOpen(false);
      }
    };

    // Defer listener attachment by one animation frame so the synthetic
    // mousedown event from the same mobile tap (which fires after onClick)
    // does not immediately close the dropdown that was just opened.
    const rafId = requestAnimationFrame(() => {
      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);
    });

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAccountMenuOpen, mobileEditorMenuOpen, mobileStepsOpen]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAvatarLoadFailed(false);
  }, [user?.avatarUrl]);

  const safeSelectedTemplate = ALL_TEMPLATES.includes(
    (editorActions?.selectedTemplate ?? 'harvard') as (typeof ALL_TEMPLATES)[number]
  )
    ? (editorActions?.selectedTemplate ?? 'harvard')
    : 'harvard';

  const creditsSource = isResumeListRoute
    ? 'resumes_header_credits'
    : isGenerationRoute
      ? 'generation_header_credits'
      : 'app_header_credits';

  const renderDesktopCenterContent = () => {
    if (isResumeListRoute) {
      return (
        <div className="flex w-full min-w-0 max-w-[760px] items-center justify-center gap-2">
          <div className="relative w-full min-w-0 flex-1 max-w-[540px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Busque um currículo gerado por vaga, empresa ou título..."
                className="h-9 border-border/60 bg-surface/50 pl-9 text-sm text-foreground placeholder:text-muted-foreground/60 focus:bg-surface"
              />
          </div>
          <Button
            variant="brand"
            className="h-8 shrink-0 whitespace-nowrap bg-brand/85 px-3.5 text-[11px] font-medium uppercase tracking-[0.05em] text-primary-foreground/95 hover:bg-brand/95"
            onClick={() => router.push('/app/resumes/new')}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Criar
          </Button>
        </div>
      );
    }

    if (isFocusModeRoute) {
      return (
        <div className="flex w-full min-w-[340px] items-center justify-center gap-2 overflow-x-auto no-scrollbar">
          {editorActions ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 shrink-0 whitespace-nowrap text-xs font-semibold text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                onClick={() => setTemplatePickerOpen(true)}
              >
                Trocar template
              </Button>

              {editorActions.onViewJobDescription ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 shrink-0 whitespace-nowrap text-xs font-semibold text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                  onClick={editorActions.onViewJobDescription}
                >
                  Ver vaga
                </Button>
              ) : null}

              {editorActions.onViewAnalysis ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 shrink-0 whitespace-nowrap text-xs font-semibold text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                  onClick={editorActions.isAnalysisView ? editorActions.onEditMode : editorActions.onViewAnalysis}
                >
                  {editorActions.isAnalysisView ? 'Voltar ao editor' : 'Ver analise'}
                </Button>
              ) : null}

              {editorActions.onCreateNewVersion ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 shrink-0 whitespace-nowrap border-border/60 bg-surface/50 text-xs font-semibold text-foreground/80 hover:bg-surface-hover hover:text-foreground"
                  onClick={editorActions.onCreateNewVersion}
                >
                  Gerar nova versao
                </Button>
              ) : null}
            </>
          ) : null}
        </div>
      );
    }

    if (isGenerationRoute) {
      return (
        <div className="flex w-full min-w-[340px] items-center justify-center gap-2 overflow-x-auto no-scrollbar">
          {GENERATION_STEPS.map((step, index) => (
            <div
              key={step}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border/40 bg-surface/40 px-3 py-1 text-[10px] font-semibold text-muted-foreground"
            >
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-border/50 text-[9px] text-foreground/70">
                {index + 1}
              </span>
              {step}
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  const renderMobileSecondRow = () => {
    if (isResumeListRoute) {
      return (
        <div className="border-t border-border/40 px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar currículo gerado..."
                className="h-9 border-border/60 bg-surface/50 pl-9 text-sm text-foreground placeholder:text-muted-foreground/60 focus:bg-surface"
              />
            </div>
            <Button
              type="button"
              variant="brand"
              size="sm"
              className="h-9 shrink-0 whitespace-nowrap bg-brand/85 px-3 text-[11px] font-medium uppercase tracking-[0.05em] text-primary-foreground/95 hover:bg-brand/95"
              onClick={() => router.push('/app/resumes/new')}
              aria-label="Novo currículo"
              title="Novo currículo"
            >
              <Plus className="mr-1 h-4 w-4" />
              Novo
            </Button>
          </div>
        </div>
      );
    }

    if (isGenerationRoute) {
      return (
        <div className="border-t border-border/40 px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x">
            <div className="inline-flex shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border border-border/40 bg-surface/40 px-3 py-1 text-[11px] font-semibold text-muted-foreground">
              Etapa 1/4
            </div>
            <div className="relative shrink-0 snap-start" ref={mobileStepsMenuRef}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 shrink-0 whitespace-nowrap text-xs font-semibold text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                onClick={() => setMobileStepsOpen((open) => !open)}
              >
                Ver etapas
              </Button>
              {mobileStepsOpen ? (
                <div className="absolute left-0 top-10 z-50 w-56 rounded-xl border border-border/75 bg-background p-2 shadow-lg shadow-black/20">
                  <div className="space-y-1.5">
                    {GENERATION_STEPS.map((step, index) => (
                      <p key={step} className="text-xs text-muted-foreground">
                        {index + 1}. {step}
                      </p>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    if (isFocusModeRoute && editorActions) {
      const actionItems: Array<{
        id: string;
        label: string;
        variant: 'ghost' | 'outline';
        onClick: () => void;
      }> = [];

      if (editorActions.onViewAnalysis) {
        actionItems.push({
          id: 'analysis',
          label: editorActions.isAnalysisView ? 'Voltar editor' : 'Ver analise',
          variant: 'ghost',
          onClick: editorActions.isAnalysisView
            ? (editorActions.onEditMode ?? editorActions.onViewAnalysis)
            : editorActions.onViewAnalysis,
        });
      }

      if (editorActions.onCreateNewVersion) {
        actionItems.push({
          id: 'new-version',
          label: 'Nova versao',
          variant: 'outline',
          onClick: editorActions.onCreateNewVersion,
        });
      }

      actionItems.push({
        id: 'template',
        label: 'Template',
        variant: 'ghost',
        onClick: () => setTemplatePickerOpen(true),
      });

      if (editorActions.onViewJobDescription) {
        actionItems.push({
          id: 'job',
          label: 'Ver vaga',
          variant: 'ghost',
          onClick: editorActions.onViewJobDescription,
        });
      }

      const primaryItems = actionItems.slice(0, 2);
      const overflowItems = actionItems.slice(2);

      return (
        <div className="border-t border-border/40 px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1 overflow-x-auto no-scrollbar snap-x">
              <div className="flex min-w-max items-center gap-2">
                {primaryItems.map((item) => (
                  <Button
                    key={item.id}
                    type="button"
                    variant={item.variant}
                    size="sm"
                    className={`h-8 shrink-0 snap-start whitespace-nowrap text-xs font-semibold ${item.variant === 'outline' ? 'border-border/60 bg-surface/50 text-foreground/80 hover:bg-surface-hover hover:text-foreground' : 'text-muted-foreground hover:bg-surface-hover hover:text-foreground'}`}
                    onClick={item.onClick}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>

            {overflowItems.length ? (
              <div className="relative shrink-0" ref={mobileEditorMenuRef}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 shrink-0 whitespace-nowrap text-xs font-semibold text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                  onClick={() => setMobileEditorMenuOpen((open) => !open)}
                >
                  <MoreHorizontal className="mr-1.5 h-4 w-4" />
                  Acoes
                </Button>
                {mobileEditorMenuOpen ? (
                  <div className="absolute right-0 top-10 z-50 w-44 rounded-xl border border-border/75 bg-background p-1.5 shadow-lg shadow-black/20">
                    {overflowItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="flex h-9 w-full items-center rounded-lg px-3 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                        onClick={() => {
                          setMobileEditorMenuOpen(false);
                          item.onClick();
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-brand/45 bg-background/78 shadow-[0_1px_0_0_rgba(217,154,0,0.16)] backdrop-blur-xl dark:border-brand/50 dark:shadow-[0_1px_0_0_rgba(250,204,21,0.22)]">
      <div className="mx-auto w-full max-w-[1700px] px-3 sm:px-4 lg:px-6">
        <div className="flex h-14 items-center gap-2 sm:h-15 sm:gap-2 lg:h-16 lg:gap-3">
          <div className="flex shrink-0 items-center">
            <Link
              href="/app/resumes"
              className="group inline-flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-surface-hover/50"
              aria-label="Voltar para curriculos"
            >
              <Logo variant="curriculos" className="h-6 w-auto sm:h-7 lg:h-8" />
              {(isFocusModeRoute || isGenerationRoute) && (
                <div className="hidden items-center gap-2 lg:flex">
                  <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-muted-foreground/40" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.05em] text-muted-foreground/70 group-hover:text-foreground">
                    {isFocusModeRoute ? 'Editor' : 'Gerar'}
                  </span>
                </div>
              )}
            </Link>
          </div>

          <div className="hidden min-w-0 flex-1 items-center justify-center lg:flex">
            {renderDesktopCenterContent()}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 lg:gap-2">
            <Link
              href={`/app/account?tab=billing&confirmPlans=1&plansSource=${creditsSource}`}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border/60 bg-surface/45 px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:border-border hover:bg-surface-hover/60 hover:text-foreground sm:px-2.5 lg:h-8"
            >
              <Wallet className="h-3.5 w-3.5 text-brand/85" />
              <span className="font-semibold text-brand">{credits}</span>
              <span className="hidden lg:inline">{credits === 1 ? 'credito' : 'creditos'}</span>
            </Link>

            <Button
              variant="ghost"
              size="icon-sm"
              className="h-8 w-8 rounded-md text-muted-foreground hover:bg-surface-hover/50 hover:text-foreground lg:h-9 lg:w-9"
              onClick={cycleTheme}
              aria-label={`Alternar tema. Tema atual: ${themeLabel}`}
            >
              <ThemeIcon size={16} />
            </Button>

            <div className="relative" ref={accountMenuRef}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={`h-8 gap-1.5 rounded-lg border border-transparent px-1.5 text-muted-foreground transition-all hover:bg-surface-hover/50 hover:text-foreground lg:h-9 lg:gap-2 lg:px-2 ${isAccountRoute ? 'bg-surface-hover/50 text-foreground' : ''}`}
                onClick={() => setIsAccountMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={isAccountMenuOpen}
                aria-label="Abrir menu da conta"
              >
                {user?.avatarUrl && !avatarLoadFailed ? (
                  <img
                    src={user.avatarUrl}
                    alt={avatarAlt}
                    className="h-7 w-7 rounded-full border border-border/60 object-cover lg:h-8 lg:w-8"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarLoadFailed(true)}
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand/10 text-[11px] font-bold text-brand lg:h-8 lg:w-8">
                    {avatarInitials}
                  </div>
                )}
                <span className="hidden text-xs font-semibold lg:inline">{firstName}</span>
                <ChevronDown size={14} className={`hidden opacity-50 transition-transform lg:block ${isAccountMenuOpen ? 'rotate-180' : ''}`} />
              </Button>

              {isAccountMenuOpen ? (
                <div
                  role="menu"
                  aria-label="Menu da conta"
                  className="absolute right-0 top-11 z-50 w-60 rounded-xl border border-border/75 bg-background p-1.5 text-foreground shadow-lg shadow-black/20"
                >
                  <div className="mb-1.5 rounded-lg bg-surface-hover/40 px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {user?.avatarUrl && !avatarLoadFailed ? (
                        <img
                          src={user.avatarUrl}
                          alt={avatarAlt}
                          className="h-9 w-9 rounded-full border border-border/60 object-cover"
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarLoadFailed(true)}
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                          {avatarInitials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{firstName}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
                        <p className="mt-1 text-[11px] font-medium text-brand">{creditsLabel}</p>
                      </div>
                    </div>
                  </div>
                  <Link
                    href="/app/account?tab=perfil"
                    role="menuitem"
                    className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                    onClick={() => setIsAccountMenuOpen(false)}
                  >
                    <Settings size={14} />
                    Perfil e configuracoes
                  </Link>
                  <Link
                    href="/app/account?tab=billing&confirmPlans=1&plansSource=header_account_menu"
                    role="menuitem"
                    className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                    onClick={() => setIsAccountMenuOpen(false)}
                  >
                    <Wallet size={14} />
                    Pacotes e creditos
                  </Link>
                  <Link
                    href="/app/account?tab=faq"
                    role="menuitem"
                    className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                    onClick={() => setIsAccountMenuOpen(false)}
                  >
                    <HelpCircle size={14} />
                    Ajuda e duvidas
                  </Link>
                  <div className="my-1 h-px bg-border/50" />
                  <button
                    type="button"
                    role="menuitem"
                    className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => {
                      setIsAccountMenuOpen(false);
                      logout();
                    }}
                  >
                    <LogOut size={14} />
                    Sair
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="lg:hidden">{renderMobileSecondRow()}</div>
      </div>

      {editorActions ? (
        <TemplatePickerModal
          open={templatePickerOpen}
          onOpenChange={setTemplatePickerOpen}
          selectedTemplate={safeSelectedTemplate}
          onSelect={(template) => {
            void handleTemplateChange(template);
          }}
        />
      ) : null}
    </header>
  );
}
