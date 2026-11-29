// apps/commuter-web/src/config.ts
/// <reference types="vite/client" />

export const getApiUrl = (): string => {
  const env = (import.meta as any).env;
  if (env && env.VITE_API_URL) return env.VITE_API_URL;
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return window.location.origin; // Same-origin serverless on Vercel
  }
  return 'http://localhost:4000';
};

export const getWsUrl = (): string => {
  const env = (import.meta as any).env;
  if (env && env.VITE_WS_URL) return env.VITE_WS_URL;
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}`;
  }
  return 'ws://localhost:4000';
};

export const getAuthorityUrl = (): string => {
  const env = (import.meta as any).env;
  if (env && env.VITE_AUTHORITY_URL) return env.VITE_AUTHORITY_URL;
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `${window.location.origin}/authority`;
  }
  return 'http://localhost:3001';
};
