import { WebView } from 'react-native-webview';

export const ArcadeView = ({ html }: { html: string }) => (
  <WebView
    source={{ html, baseUrl: 'https://gridline.local/' }}
    originWhitelist={['*']}
    style={{ flex: 1, backgroundColor: '#0b1a0e' }}
    scrollEnabled={false}
    bounces={false}
    javaScriptEnabled
    setSupportMultipleWindows={false}
  />
);
