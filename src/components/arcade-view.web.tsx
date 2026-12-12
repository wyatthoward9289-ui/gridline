import { createElement } from 'react';

// On web, the game runs in a sandboxed iframe instead of a WebView.
export const ArcadeView = ({ html }: { html: string }) =>
  createElement('iframe', { srcDoc: html, sandbox: 'allow-scripts', title: 'Gridline Arcade', style: { flex: 1, border: 0, width: '100%', height: '100%', background: '#0b1a0e' } });
