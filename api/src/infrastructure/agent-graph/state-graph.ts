import {
  END,
  START,
  type CompiledGraph,
  type EdgeRouter,
  type GraphNode,
  type GraphRunOptions,
} from './graph.types';

const DEFAULT_MAX_STEPS = 50;

type ConditionalEdge<TState extends object> = {
  router: EdgeRouter<TState>;
  routes: Record<string, string>;
};

export class StateGraph<TState extends object> {
  private readonly nodes = new Map<string, GraphNode<TState>>();
  private readonly fixedEdges = new Map<string, string>();
  private readonly conditionalEdges = new Map<string, ConditionalEdge<TState>>();

  addNode(name: string, node: GraphNode<TState>): this {
    if (name === START || name === END) {
      throw new Error(`Node name "${name}" is reserved.`);
    }
    if (this.nodes.has(name)) {
      throw new Error(`Node "${name}" is already registered.`);
    }
    this.nodes.set(name, node);
    return this;
  }

  addEdge(from: string | typeof START, to: string | typeof END): this {
    this.assertSingleOutgoing(from);
    this.fixedEdges.set(from, to);
    return this;
  }

  addConditionalEdges(
    from: string,
    router: EdgeRouter<TState>,
    routes: Record<string, string>,
  ): this {
    this.assertSingleOutgoing(from);
    this.conditionalEdges.set(from, { router, routes });
    return this;
  }

  compile(): CompiledGraph<TState> {
    this.validate();

    const nodes = this.nodes;
    const fixedEdges = this.fixedEdges;
    const conditionalEdges = this.conditionalEdges;

    const resolveNext = async (current: string, state: TState): Promise<string> => {
      const fixedTarget = fixedEdges.get(current);
      if (fixedTarget !== undefined) {
        return fixedTarget;
      }
      const conditional = conditionalEdges.get(current);
      if (!conditional) {
        return END;
      }
      const routeKey = await conditional.router(state);
      const conditionalTarget = conditional.routes[routeKey];
      if (conditionalTarget === undefined) {
        throw new Error(
          `Conditional router for "${current}" returned unknown route "${routeKey}". ` +
            `Available routes: ${Object.keys(conditional.routes).join(', ')}.`,
        );
      }
      return conditionalTarget;
    };

    return {
      async invoke(initialState: TState, options?: GraphRunOptions): Promise<TState> {
        const maxSteps = options?.maxSteps ?? DEFAULT_MAX_STEPS;
        let currentState = { ...initialState };
        let currentNode = fixedEdges.get(START);
        if (currentNode === undefined) {
          throw new Error('Graph has no edge from START.');
        }

        let stepCount = 0;
        while (currentNode !== END) {
          if (stepCount >= maxSteps) {
            throw new Error(
              `Graph exceeded maxSteps (${maxSteps}). Possible infinite loop near "${currentNode}".`,
            );
          }
          stepCount += 1;

          const node = nodes.get(currentNode);
          if (!node) {
            throw new Error(`Graph reached unknown node "${currentNode}".`);
          }

          const patch = await node(currentState);
          if (patch) {
            currentState = { ...currentState, ...patch };
          }

          currentNode = await resolveNext(currentNode, currentState);
        }

        return currentState;
      },
    };
  }

  private assertSingleOutgoing(from: string): void {
    if (this.fixedEdges.has(from) || this.conditionalEdges.has(from)) {
      throw new Error(`Node "${from}" already has an outgoing edge.`);
    }
  }

  private validate(): void {
    if (!this.fixedEdges.has(START) && !this.conditionalEdges.has(START)) {
      throw new Error('Graph must define an edge from START.');
    }

    const targets: string[] = [];
    for (const [from, to] of this.fixedEdges) {
      if (from !== START) {
        this.assertNodeExists(from);
      }
      targets.push(to);
    }
    for (const [from, edge] of this.conditionalEdges) {
      this.assertNodeExists(from);
      targets.push(...Object.values(edge.routes));
    }

    for (const target of targets) {
      if (target !== END) {
        this.assertNodeExists(target);
      }
    }
  }

  private assertNodeExists(name: string): void {
    if (!this.nodes.has(name)) {
      throw new Error(`Edge references unknown node "${name}".`);
    }
  }
}
