'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { trackEvent } from '@/lib/stats/client';

// Page link (Ctrl/middle click, iOS, no JS) vs. the printable version with the phone number.
const CV_URL = '/cv';
const PRINT_URL = '/cv/print';

// iOS Safari prints the whole page instead of an iframe, so there the link
// just opens the CV page (print from the share menu).
const isIos = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/**
 * "Download CV" link that opens the browser's print dialog for the CV
 * (Save as PDF) without leaving the page. The CV is loaded into a hidden
 * iframe on the first click, so the PDF is always up to date and its text
 * stays selectable. Ctrl/middle click, no JavaScript and iOS: a plain link to /cv.
 */
type Props = {
  className?: string;
  children: ReactNode;
  /** Which button it was (header, hero, contact...), for the visit statistics. */
  place: string;
};

const CvDownload = ({ className, children, place }: Props) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [requested, setRequested] = useState(false);
  const [loading, setLoading] = useState(false);

  const print = () => {
    const frameWindow = frameRef.current?.contentWindow;
    if (!frameWindow) return;
    // Chrome names the PDF after the *top* page's title, not the iframe's, so
    // borrow the CV's title ("CV_Denysiuk_Serhii_FullStack") while printing.
    const pageTitle = document.title;
    const restoreTitle = () => {
      document.title = pageTitle;
    };
    document.title = frameWindow.document.title || pageTitle;
    frameWindow.addEventListener('afterprint', restoreTitle, { once: true });
    window.addEventListener('afterprint', restoreTitle, { once: true });
    frameWindow.focus();
    frameWindow.print();
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    trackEvent('cv_download', { target: place });
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || isIos()) return;
    event.preventDefault();
    if (loading) return;
    if (requested) {
      print();
    } else {
      setLoading(true);
      setRequested(true); // the iframe's onLoad prints
    }
  };

  const handleLoad = () => {
    setLoading(false);
    print();
  };

  return (
    <>
      <a
        href={CV_URL}
        className={className}
        onClick={handleClick}
        aria-busy={loading}
        style={loading ? { cursor: 'progress' } : undefined}
      >
        {children}
      </a>
      {requested && (
        <iframe
          ref={frameRef}
          src={PRINT_URL}
          title="CV for printing"
          aria-hidden="true"
          tabIndex={-1}
          onLoad={handleLoad}
          // Off-screen but rendered: browsers print an empty page from display:none iframes.
          style={{ position: 'fixed', right: 0, bottom: 0, width: 0, height: 0, border: 0 }}
        />
      )}
    </>
  );
};

export default CvDownload;
