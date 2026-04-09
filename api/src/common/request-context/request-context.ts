import { AsyncLocalStorage } from 'node:async_hooks';

interface RequestContextStore {
  requestId: string;
}

const requestContextStorage = new AsyncLocalStorage<RequestContextStore>();

export class RequestContext {
  static run<T>(requestId: string, callback: () => T): T {
    return requestContextStorage.run({ requestId }, callback);
  }

  static getRequestId(): string | undefined {
    return requestContextStorage.getStore()?.requestId;
  }
}
