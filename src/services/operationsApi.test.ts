import { describe, expect, it } from 'vitest';
import { createOperationsRepository } from './operationsApi';

describe('operations repository', () => {
  it('returns workflow and KPI collections from the mock adapter', async () => {
    const repository = createOperationsRepository();
    const query = { range: '7D' as const, environment: 'production' as const };

    const workflows = await repository.workflows(query);
    const kpis = await repository.kpis(query);

    expect(workflows.data.length).toBeGreaterThan(0);
    expect(workflows.data.every((workflow) => Boolean(workflow.id))).toBe(true);
    expect(kpis.data.throughput.value).toBeGreaterThan(0);
  });

  it('creates a separate revenue series for each supported range', async () => {
    const repository = createOperationsRepository();
    const sevenDay = await repository.revenue({ range: '7D', environment: 'production' });
    const thirtyDay = await repository.revenue({ range: '30D', environment: 'production' });

    expect(sevenDay.data).toHaveLength(7);
    expect(thirtyDay.data).toHaveLength(15);
  });
});
