import { useEffect } from 'react';

export function useDocumentTitle(title?: string) {
  useEffect(() => { document.title = title ? `${title} | Chromatic` : 'Chromatic: find the colors that feel right'; }, [title]);
}
