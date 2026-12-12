import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import '@fontsource/noto-sans-ethiopic/400.css';
import '@fontsource/noto-sans-ethiopic/600.css';
import '@fontsource/noto-sans-ethiopic/700.css';
import { amharicMessages, amharicModuleMessages, amharicWebMessages } from './amharicCopy.ts';
import { App } from './App.tsx';
import './styles.css';

const client = new AiConnect();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AiConnectProvider
      client={client}
      messages={amharicMessages}
      moduleMessages={amharicModuleMessages}
      webMessages={amharicWebMessages}
    >
      <App />
    </AiConnectProvider>
  </StrictMode>,
);
