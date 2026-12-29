import { useEffect, useState } from 'react';

interface MessageResponse {
  message: string;
}

export default function App() {
  const [message, setMessage] = useState('Loading...');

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

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <h1>Hello, World!</h1>
      <p>Your local web app is running.</p>
      <p id="message">{message}</p>
    </main>
  );
}
