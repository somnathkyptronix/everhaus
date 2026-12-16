import React, { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description?: string;
  canonicalPath?: string;
  structuredData?: Record<string, unknown>;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  canonicalPath,
  structuredData,
}) => {
  useEffect(() => {
    document.title = title.includes('Passivhaus Micro Homes') ? title : `${title} | Passivhaus Micro Homes`;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }

    if (canonicalPath) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      const origin = window.location.origin;
      link.setAttribute('href', `${origin}${canonicalPath}`);
    }

    if (structuredData) {
      let script = document.getElementById('passivhaus-jsonld') as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = 'passivhaus-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.text = JSON.stringify(structuredData);
    }
  }, [title, description, canonicalPath, structuredData]);

  return null;
};
