import React, { useEffect } from 'react';
import { SEO_METADATA, SITE_CONFIG, type PageSeoMeta } from '../../data/siteContent';

interface PageMetaProps {
  pageKey?: keyof typeof SEO_METADATA;
  customMeta?: PageSeoMeta;
  title?: string;
  description?: string;
  path?: string;
}

export const PageMeta: React.FC<PageMetaProps> = ({
  pageKey,
  customMeta,
  title,
  description,
  path,
}) => {
  const directMeta: PageSeoMeta | undefined =
    title && description && path ? { title, description, path } : undefined;
  const meta =
    customMeta ?? directMeta ?? (pageKey ? SEO_METADATA[pageKey] : SEO_METADATA.home);

  useEffect(() => {
    if (!meta) return;

    // 1. Page Title
    document.title = meta.title;

    const setMetaTag = (attrName: string, attrVal: string, content: string) => {
      let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const canonicalUrl = `${SITE_CONFIG.domain}${meta.path === '/' ? '' : meta.path}`;
    const ogImageUrl = meta.ogImage
      ? (meta.ogImage.startsWith('http') ? meta.ogImage : `${SITE_CONFIG.domain}${meta.ogImage}`)
      : SITE_CONFIG.defaultOgImage;

    // 2. Standard Meta Tags
    setMetaTag('name', 'description', meta.description);
    if (meta.keywords && meta.keywords.length > 0) {
      setMetaTag('name', 'keywords', meta.keywords.join(', '));
    }
    setMetaTag('name', 'author', SITE_CONFIG.name);

    // 3. Open Graph Tags
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', SITE_CONFIG.name);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:image', ogImageUrl);

    // 4. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:site', '@revatyahq');
    setMetaTag('name', 'twitter:creator', '@revatyahq');
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);
    setMetaTag('name', 'twitter:image', ogImageUrl);

    // 5. Canonical Link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    // 6. Route-Specific JSON-LD Schema (Breadcrumbs & WebPage entity)
    const schemaId = 'revatya-route-schema';
    let scriptEl = document.getElementById(schemaId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = schemaId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const breadcrumbs = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_CONFIG.domain}/`,
      },
    ];

    if (meta.path !== '/') {
      const pageName = meta.title.split('·')[0].trim();
      breadcrumbs.push({
        '@type': 'ListItem',
        position: 2,
        name: pageName,
        item: canonicalUrl,
      });
    }

    const routeSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: breadcrumbs,
        },
        {
          '@type': meta.schemaType || 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: meta.title,
          description: meta.description,
          isPartOf: {
            '@id': `${SITE_CONFIG.domain}/#website`,
          },
          about: {
            '@id': `${SITE_CONFIG.domain}/#organization`,
          },
          inLanguage: 'en-US',
        },
      ],
    };

    scriptEl.textContent = JSON.stringify(routeSchema);
  }, [meta]);

  return null;
};
