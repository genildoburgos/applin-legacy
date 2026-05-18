import { useState } from 'react';
import { usersService } from '@/services/users.service';
import { appService } from '@/services/app.service';
import { healthService } from '@/services/health.service';
import { adminNotificationsService } from '@/services/admin-notifications.service';
import { monitoringService } from '@/services/monitoring.service';
import type {
  AppConfigResponse,
  HealthResponse,
  ListUsersResponse,
  MonitoringResponse,
  RecentOperationalEvent,
  TelegramStatusResponse,
  TelegramTestResponse,
} from '@/types';

export interface AsyncCardState<T> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
  data: T | null;
}

function createInitialCardState<T>(): AsyncCardState<T> {
  return {
    loading: false,
    loaded: false,
    error: null,
    data: null,
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    const message = response?.data?.message;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
  }
  return fallback;
}

export function useAdminSettingsData() {
  const USERS_PAGE_SIZE = 10;
  const [usersState, setUsersState] = useState<AsyncCardState<ListUsersResponse>>(
    createInitialCardState(),
  );
  const [usersCurrentCursor, setUsersCurrentCursor] = useState<string | undefined>(
    undefined,
  );
  const [usersCursorHistory, setUsersCursorHistory] = useState<
    Array<string | undefined>
  >([]);
  const [appConfigState, setAppConfigState] = useState<AsyncCardState<AppConfigResponse>>(
    createInitialCardState(),
  );
  const [healthState, setHealthState] = useState<AsyncCardState<HealthResponse>>(
    createInitialCardState(),
  );
  const [telegramStatusState, setTelegramStatusState] =
    useState<AsyncCardState<TelegramStatusResponse>>(createInitialCardState());
  const [telegramTestState, setTelegramTestState] = useState<{
    loading: boolean;
    error: string | null;
    success: string | null;
    data: TelegramTestResponse | null;
  }>({
    loading: false,
    error: null,
    success: null,
    data: null,
  });
  const [recentEventsState, setRecentEventsState] = useState<
    AsyncCardState<RecentOperationalEvent[]>
  >(createInitialCardState());
  const [monitoringState, setMonitoringState] = useState<AsyncCardState<MonitoringResponse>>(
    createInitialCardState(),
  );

  const loadUsers = async (cursor?: string) => {
    setUsersState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await usersService.listUsers(USERS_PAGE_SIZE, cursor);
      setUsersState({
        loading: false,
        loaded: true,
        error: null,
        data,
      });
      setUsersCurrentCursor(cursor);
    } catch (error: unknown) {
      setUsersState((prev) => ({
        ...prev,
        loading: false,
        loaded: true,
        error: getErrorMessage(error, 'Nao foi possivel carregar usuarios.'),
      }));
    }
  };

  const refreshUsers = async () => {
    await loadUsers(usersCurrentCursor);
  };

  const loadNextUsersPage = async () => {
    const nextCursor = usersState.data?.nextCursor;
    if (!nextCursor || usersState.loading) {
      return;
    }
    setUsersCursorHistory((prev) => [...prev, usersCurrentCursor]);
    await loadUsers(nextCursor);
  };

  const loadPreviousUsersPage = async () => {
    if (usersCursorHistory.length === 0 || usersState.loading) {
      return;
    }
    const previousCursor = usersCursorHistory[usersCursorHistory.length - 1];
    setUsersCursorHistory((prev) => prev.slice(0, -1));
    await loadUsers(previousCursor);
  };

  const loadAppConfig = async () => {
    setAppConfigState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await appService.getConfig();
      setAppConfigState({
        loading: false,
        loaded: true,
        error: null,
        data,
      });
    } catch (error: unknown) {
      setAppConfigState((prev) => ({
        ...prev,
        loading: false,
        loaded: true,
        error: getErrorMessage(error, 'Nao foi possivel carregar configuracoes.'),
      }));
    }
  };

  const loadHealth = async () => {
    setHealthState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await healthService.getStatus();
      setHealthState({
        loading: false,
        loaded: true,
        error: null,
        data,
      });
    } catch (error: unknown) {
      setHealthState((prev) => ({
        ...prev,
        loading: false,
        loaded: true,
        error: getErrorMessage(error, 'Nao foi possivel carregar saude do sistema.'),
      }));
    }
  };

  const loadTelegramStatus = async () => {
    setTelegramStatusState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await adminNotificationsService.getTelegramStatus();
      setTelegramStatusState({
        loading: false,
        loaded: true,
        error: null,
        data,
      });
    } catch (error: unknown) {
      setTelegramStatusState((prev) => ({
        ...prev,
        loading: false,
        loaded: true,
        error: getErrorMessage(error, 'Nao foi possivel carregar status do Telegram.'),
      }));
    }
  };

  const sendTelegramTest = async () => {
    setTelegramTestState({
      loading: true,
      error: null,
      success: null,
      data: null,
    });
    try {
      const data = await adminNotificationsService.sendTelegramTest();
      const messageId =
        typeof data.messageId === 'number' ? ` (messageId: ${data.messageId})` : '';
      setTelegramTestState({
        loading: false,
        error: null,
        success: `Mensagem de teste enviada com sucesso${messageId}.`,
        data,
      });
      void loadTelegramStatus();
    } catch (error: unknown) {
      setTelegramTestState({
        loading: false,
        error: getErrorMessage(error, 'Falha ao enviar teste do Telegram.'),
        success: null,
        data: null,
      });
    }
  };

  const loadRecentOperationalEvents = async () => {
    setRecentEventsState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await adminNotificationsService.getRecentOperationalEvents();
      setRecentEventsState({
        loading: false,
        loaded: true,
        error: null,
        data,
      });
    } catch (error: unknown) {
      setRecentEventsState((prev) => ({
        ...prev,
        loading: false,
        loaded: true,
        error: getErrorMessage(error, 'Nao foi possivel carregar eventos recentes.'),
      }));
    }
  };

  const loadMonitoring = async () => {
    setMonitoringState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await monitoringService.getMetrics();
      setMonitoringState({
        loading: false,
        loaded: true,
        error: null,
        data,
      });
    } catch (error: unknown) {
      setMonitoringState((prev) => ({
        ...prev,
        loading: false,
        loaded: true,
        error: getErrorMessage(error, 'Nao foi possivel carregar metricas do servidor.'),
      }));
    }
  };

  return {
    usersState,
    appConfigState,
    healthState,
    telegramStatusState,
    telegramTestState,
    recentEventsState,
    monitoringState,
    loadUsers,
    loadAppConfig,
    loadHealth,
    loadTelegramStatus,
    sendTelegramTest,
    loadRecentOperationalEvents,
    loadMonitoring,
    usersCanGoNext: Boolean(usersState.data?.nextCursor),
    usersCanGoPrevious: usersCursorHistory.length > 0,
    refreshUsers,
    loadNextUsersPage,
    loadPreviousUsersPage,
  };
}

