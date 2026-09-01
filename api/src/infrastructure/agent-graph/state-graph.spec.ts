import { END, START, StateGraph } from './index';

type TestState = { value: number; route?: string };

describe('StateGraph', () => {
  it('executes nodes and merges state patches', async () => {
    const graph = new StateGraph<TestState>()
      .addNode('increment', (state) => ({ value: state.value + 1 }))
      .addEdge(START, 'increment')
      .addEdge('increment', END)
      .compile();

    await expect(graph.invoke({ value: 1 })).resolves.toEqual({ value: 2 });
  });

  it('follows conditional routes', async () => {
    const graph = new StateGraph<TestState>()
      .addNode('route', () => ({ route: 'right' }))
      .addNode('right', () => ({ value: 10 }))
      .addNode('left', () => ({ value: 0 }))
      .addEdge(START, 'route')
      .addConditionalEdges('route', (state) => state.route ?? 'left', {
        right: 'right',
        left: 'left',
      })
      .addEdge('right', END)
      .addEdge('left', END)
      .compile();

    await expect(graph.invoke({ value: 1 })).resolves.toEqual({ value: 10, route: 'right' });
  });

  it('rejects loops that exceed maxSteps', async () => {
    const graph = new StateGraph<TestState>()
      .addNode('loop', () => ({}))
      .addEdge(START, 'loop')
      .addEdge('loop', 'loop')
      .compile();

    await expect(graph.invoke({ value: 1 }, { maxSteps: 2 })).rejects.toThrow(/maxSteps/);
  });

  it('validates referenced nodes during compilation', () => {
    expect(() =>
      new StateGraph<TestState>().addEdge(START, 'missing').compile(),
    ).toThrow(/unknown node/);
  });
});
