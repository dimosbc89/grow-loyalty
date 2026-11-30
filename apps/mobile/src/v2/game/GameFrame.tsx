import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

import { type GameFrameHandle, type GameFrameProps, isGameMessage } from './types';

/**
 * Web: the game in an iframe on the same site (the club site serves the app copy), talking
 * through window messages limited to this origin and this frame.
 */
export const GameFrame = forwardRef<GameFrameHandle, GameFrameProps>(function GameFrame({ url, title, onMessage }, ref) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const handler = useRef(onMessage);
  handler.current = onMessage;

  useImperativeHandle(ref, () => ({
    send(message) {
      frame.current?.contentWindow?.postMessage({ type: 'yiayia-app', ...message }, window.location.origin);
    },
  }));

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      if (isGameMessage(e.data)) handler.current(e.data);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);

  return createElement('iframe', {
    ref: frame,
    src: url,
    title,
    allow: 'autoplay',
    style: { border: 0, width: '100%', height: '100%', display: 'block', background: '#EC8B7F' },
  });
});
