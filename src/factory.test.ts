// src/factory.test.ts
import { describe, it, expect, vi } from 'vitest';
import { handleFactoryGenerate, handleFactoryGetComponents } from './factoryPersistence';

describe('DIVA Factory Autonomous Persistence & AI Engine Tests', () => {

  it('should successfully generate and persist a component', async () => {
    const mockStmt = {
      bind: vi.fn().mockReturnThis(),
      run: vi.fn().mockResolvedValue({ success: true }),
    };

    const mockEnv = {
      DB: {
        prepare: vi.fn().mockReturnValue(mockStmt),
      },
      AI: {
        run: vi.fn().mockResolvedValue({
          response: 'export const TestComponent = () => <div>DIVA Core Dynamic Render</div>;'
        })
      }
    };

    const mockRequest = new Request('https://diva-core.com/api/factory/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectName: 'TestComponent',
        componentType: 'UIWidget',
        prompt: 'Generate a responsive dashboard widget',
        tenantId: 'tenant_test_01'
      }),
    });

    const response = await handleFactoryGenerate(mockRequest, mockEnv);
    const data = await response.json() as any;

    expect(response.status).toBe(200);
    expect(data.status).toBe('SUCCESS');
    expect(data.componentId).toBeDefined();
    expect(mockEnv.DB.prepare).toHaveBeenCalled();
  });

  it('should successfully retrieve components for a specific tenant', async () => {
    const mockStmt = {
      bind: vi.fn().mockReturnThis(),
      all: vi.fn().mockResolvedValue({
        results: [
          { id: 'comp_123', project_name: 'TestComponent', component_type: 'UIWidget', file_name: 'TestComponent.tsx', security_score: 100, created_at: '2026-10-14' }
        ]
      }),
    };

    const mockEnv = {
      DB: {
        prepare: vi.fn().mockReturnValue(mockStmt),
      },
    };

    const mockRequest = new Request('https://diva-core.com/api/factory/components?tenantId=tenant_test_01', {
      method: 'GET',
    });

    const response = await handleFactoryGetComponents(mockRequest, mockEnv);
    const data = await response.json() as any;

    expect(response.status).toBe(200);
    expect(data.status).toBe('SUCCESS');
    expect(data.componentsCount).toBe(1);
    expect(data.components[0].id).toBe('comp_123');
  });

});
