import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from './config.js';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('server network configuration', () => {
  it('allows loopback without an API key', () => {
    vi.stubEnv('HOST', '127.0.0.1');
    vi.stubEnv('LLM_CACHE_API_KEY', '');
    const config = loadConfig();
    expect(config.host).toBe('127.0.0.1');
    expect(config.allowedHosts).toContain('localhost');
  });

  it('requires an API key for non-loopback binds', () => {
    vi.stubEnv('HOST', '0.0.0.0');
    vi.stubEnv('LLM_CACHE_API_KEY', '');
    expect(() => loadConfig()).toThrow('LLM_CACHE_API_KEY is required');
  });

  it('accepts a secured non-loopback bind and additional hosts', () => {
    vi.stubEnv('HOST', '0.0.0.0');
    vi.stubEnv('LLM_CACHE_API_KEY', 'test-secret');
    vi.stubEnv('LLM_CACHE_ALLOWED_HOSTS', 'cache.example.com, cache.internal');
    const config = loadConfig();
    expect(config.host).toBe('0.0.0.0');
    expect(config.allowedHosts).toEqual(
      expect.arrayContaining(['cache.example.com', 'cache.internal', 'localhost']),
    );
  });
});
