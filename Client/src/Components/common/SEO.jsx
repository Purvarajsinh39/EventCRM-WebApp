import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_CONFIG, ROUTE_METADATA } from '../../utils/seoConfig';

/**
 * Helper to get or create a DOM meta/link tag
 */
function setMetaTag(attrName, attrValue, content) {
  if (!content) return;
  let element = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonicalTag(url) {
  let element = document.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

function setJsonLdScript(id, schemaObject) {
  let element = document.getElementById(id);
  if (!element) {
    element = document.createElement('script');
    element.setAttribute('type', 'application/ld+json');
    element.setAttribute('id', id);
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(schemaObject);
}

/**
 * SEO Head Component
 * Dynamically updates document.title, standard meta tags, canonical link,
 * Open Graph, Twitter cards, and structured JSON-LD per route without external dependencies.
 */
const SEO = ({
  title,
  description,
  canonicalPath,
  robots,
  ogType = 'website',
  ogImage = SITE_CONFIG.ogImage,
  schema = null
}) => {
  const location = useLocation();

  useEffect(() => {
    // 1. Resolve route defaults
    const routeConfig = ROUTE_METADATA[location.pathname] || {};
    
    // Determine whether this route is private/authenticated
    const isPrivatePath = 
      location.pathname.startsWith('/dashboard') ||
      location.pathname.startsWith('/events') ||
      location.pathname.startsWith('/attendees') ||
      location.pathname.startsWith('/subscription') ||
      location.pathname.startsWith('/settings') ||
      location.pathname.startsWith('/scanners') ||
      location.pathname.startsWith('/announcements') ||
      location.pathname.startsWith('/scanner');

    const effectiveTitle = title || routeConfig.title || (isPrivatePath ? 'Organizer Portal' : SITE_CONFIG.defaultTitle);
    const effectiveDescription = description || routeConfig.description || SITE_CONFIG.defaultDescription;
    const effectiveRobots = robots || (isPrivatePath ? 'noindex, nofollow' : (routeConfig.robots || 'index, follow'));
    const resolvedPath = canonicalPath || routeConfig.canonicalPath || location.pathname;
    const canonicalUrl = `${SITE_CONFIG.canonicalOrigin}${resolvedPath === '/' ? '' : resolvedPath}`;
    const absoluteImageUrl = ogImage.startsWith('http') ? ogImage : `${SITE_CONFIG.canonicalOrigin}${ogImage}`;

    // 2. Set Page Title
    document.title = effectiveTitle;

    // 3. Set Primary Meta Tags
    setMetaTag('name', 'description', effectiveDescription);
    setMetaTag('name', 'robots', effectiveRobots);
    setCanonicalTag(canonicalUrl);

    // 4. Set Open Graph Meta Tags
    setMetaTag('property', 'og:title', effectiveTitle);
    setMetaTag('property', 'og:description', effectiveDescription);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', ogType || routeConfig.ogType || 'website');
    setMetaTag('property', 'og:site_name', SITE_CONFIG.name);
    setMetaTag('property', 'og:image', absoluteImageUrl);
    setMetaTag('property', 'og:locale', SITE_CONFIG.locale);

    // 5. Set Twitter Card Meta Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', effectiveTitle);
    setMetaTag('name', 'twitter:description', effectiveDescription);
    setMetaTag('name', 'twitter:image', absoluteImageUrl);

    // 6. Manage Page-Specific Structured Data Schema
    const scriptId = 'page-schema-jsonld';
    if (schema) {
      setJsonLdScript(scriptId, schema);
    } else {
      const existingScript = document.getElementById(scriptId);
      if (existingScript) {
        existingScript.remove();
      }
    }
  }, [title, description, canonicalPath, robots, ogType, ogImage, schema, location.pathname]);

  return null;
};

export default SEO;
