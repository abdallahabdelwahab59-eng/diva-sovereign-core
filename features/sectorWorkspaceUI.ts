import { renderTreasurySuite } from './workspaces/treasurySuiteUI';
export async function renderSectorWorkspace(request: Request, env: any): Promise<Response> {
  return renderTreasurySuite(request, env);
}
