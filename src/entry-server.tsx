import {StrictMode} from 'react';
import {renderToString} from 'react-dom/server';
import App from './App.tsx';
import type {PagePath} from './utils/routes';

/** Build-time only: renders one page to HTML so search engines get the text without running JS. */
export function render(path: PagePath): string {
  return renderToString(
    <StrictMode>
      <App initialPath={path} />
    </StrictMode>,
  );
}
