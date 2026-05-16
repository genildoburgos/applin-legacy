import { AsyncLocalStorage } from 'node:async_hooks';

interface RequestContextStore {
  requestId: string;
  userId?: string;
  userEmail?: string;
}

const requestContextStorage = new AsyncLocalStorage<RequestContextStore>();

export class RequestContext {
  static run<T>(requestId: string, callback: () => T): T {
    return requestContextStorage.run({ requestId }, callback);
  }

  static getRequestId(): string | undefined {
    return requestContextStorage.getStore()?.requestId;
  }

  static setActor(actor: { userId?: string; userEmail?: string }): void {
    const store = requestContextStorage.getStore();
    if (!store) {
      return;
    }

    if (actor.userId) {
      store.userId = actor.userId;
    }
    if (actor.userEmail) {
      store.userEmail = actor.userEmail;
    }
  }

  static getUserId(): string | undefined {
    return requestContextStorage.getStore()?.userId;
  }

  static getUserEmail(): string | undefined {
    return requestContextStorage.getStore()?.userEmail;
  }
}
