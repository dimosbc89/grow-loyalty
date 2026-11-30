import { type ComponentType, type Ref, forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewProps } from 'react-native-webview';
import type { ShouldStartLoadRequest, WebViewMessageEvent } from 'react-native-webview/lib/WebViewTypes';

// react-native-webview 14's class typings don't fit React 19's JSX types: use it through its props.
const View = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

import { type GameFrameHandle, type GameFrameProps, isGameMessage } from './types';

/**
 * iOS and Android: the game from the club site in a web view. Only that site loads in
 * it; the game posts through ReactNativeWebView, the app answers by calling
 * window.__yiayiaApp (the copy's app bridge).
 */
export const GameFrame = forwardRef<GameFrameHandle, GameFrameProps>(function GameFrame({ url, title, onMessage }, ref) {
  const view = useRef<WebView>(null);
  const origin = new URL(url).origin;

  useImperativeHandle(ref, () => ({
    send(message) {
      view.current?.injectJavaScript(`window.__yiayiaApp && window.__yiayiaApp(${JSON.stringify(message)}); true;`);
    },
  }));

  return (
    <View
      ref={view}
      source={{ uri: url }}
      accessibilityLabel={title}
      originWhitelist={[origin]}
      onShouldStartLoadWithRequest={(req: ShouldStartLoadRequest) => req.url.startsWith(origin)}
      setSupportMultipleWindows={false}
      javaScriptEnabled
      mediaPlaybackRequiresUserAction={false}
      allowsInlineMediaPlayback
      bounces={false}
      scrollEnabled={false}
      overScrollMode="never"
      style={styles.view}
      onMessage={(e: WebViewMessageEvent) => {
        try {
          const data: unknown = JSON.parse(e.nativeEvent.data);
          if (isGameMessage(data)) onMessage(data);
        } catch {
          // not ours
        }
      }}
    />
  );
});

const styles = StyleSheet.create({ view: { flex: 1, backgroundColor: '#EC8B7F' } });
