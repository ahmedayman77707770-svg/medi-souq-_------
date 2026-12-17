import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

function mountMediSouq() {
  const customSelector =
    typeof window !== 'undefined'
      ? window.MEDI_SOUQ_CONFIG?.mountSelector
      : undefined;

  const container =
    (customSelector ? document.querySelector(customSelector) : null) ||
    document.getElementById('medi-souq-root') ||
    document.getElementById('root');

  if (!container) {
    return;
  }

  const hideHeader =
    container.getAttribute('data-hide-header') === 'true' ||
    Boolean(window.MEDI_SOUQ_CONFIG?.hideHeader);
  const hideFooter =
    container.getAttribute('data-hide-footer') === 'true' ||
    Boolean(window.MEDI_SOUQ_CONFIG?.hideFooter);

  createRoot(container).render(
    <StrictMode>
      <ErrorBoundary>
        <App hideHeader={hideHeader} hideFooter={hideFooter} />
      </ErrorBoundary>
    </StrictMode>,
  );
}

mountMediSouq();
