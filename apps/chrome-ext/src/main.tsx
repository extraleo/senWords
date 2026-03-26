import { createRoot } from 'react-dom/client';

const App = () => {
  return (
    <div style={{ padding: '20px', minWidth: '300px' }}>
      <h2>SenWords</h2>
      <p>Select text on any webpage to save it to your vocabulary list.</p>
    </div>
  );
};

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<App />);
}