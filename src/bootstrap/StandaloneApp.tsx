import React from 'react';
import MiniAppRoot from './MiniAppRoot';
import { standaloneBridge } from './bridge/standaloneBridge';

export function StandaloneApp() {
  return <MiniAppRoot bridge={standaloneBridge} />;
}