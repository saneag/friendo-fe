import React from 'react';

export const DEFAULT_TITLE = 'Friendo';

export const useDocumentTitle = (title?: string) => {
  React.useEffect(() => {
    document.title = title || DEFAULT_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
};
