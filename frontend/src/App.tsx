import { useEffect, useState } from 'react';

interface MessageResponse {
  message: string;
}

interface ConfigResponse {
  environment: string;
  banner: string;
  showDebugInfo: boolean;
}

export default function App() {
  const [message, setMessage] = useState('Loading...');
  const [config, setConfig] = useState<ConfigResponse | null>(null);

  useEffect(() => {
    let active = true;

    fetch('/api/message')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load message');
        }
        return res.json() as Promise<MessageResponse>;
      })
      .then((data) => {
        if (active) {
          setMessage(data.message);
        }
      })
      .catch(() => {
        if (active) {
          setMessage('Unable to load message.');
        }
      });

    fetch('/api/config')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load config');
        }
        return res.json() as Promise<ConfigResponse>;
      })
      .then((data) => {
        if (active) {
          setConfig(data);
        }
      })
      .catch(() => {
        // Keep config null if unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      {config && (
        <p data-testid="env-banner">
          <strong>[{config.environment.toUpperCase()}]</strong> {config.banner}
        </p>
      )}
      <h1>Hello, World!</h1>
      <p>Your local web app is running.</p>
      <p id="message">{message}</p>
      {config?.showDebugInfo && (
        <p>
          <small>Debug mode is enabled for this environment.</small>
        </p>
      )}
    </main>
  );
}
