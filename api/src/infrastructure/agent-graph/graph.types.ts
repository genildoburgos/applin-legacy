export const START = '__start__' as const;
export const END = '__end__' as const;

export type StartNode = typeof START;
export type EndNode = typeof END;

export type GraphNode<TState extends object> = (
  state: TState,
) => Promise<Partial<TState>> | Partial<TState>;

export type EdgeRouter<TState extends object> = (
  state: TState,
) => string | Promise<string>;

export type GraphRunOptions = {
  maxSteps?: number;
};

export interface CompiledGraph<TState extends object> {
  invoke(initialState: TState, options?: GraphRunOptions): Promise<TState>;
}
