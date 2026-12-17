/**
 * Full custom swizzle (not a @theme-original wrapper) -- @docusaurus/
 * theme-classic's stock Footer has no equivalent to any of this (it
 * only renders link columns + a single logo/copyright row). Content
 * stays config-driven (reads `footer.links` / `footer.copyright` from
 * docusaurus.config.ts via useThemeConfig, same as the original); only
 * the brand/social column and bottom bar are new, hardcoded here since
 * they aren't really per-page config.
 *
 * Single row: the brand column (logo/tagline + social icons stacked
 * below it, see .footerBrandCol) on the left, the config-driven link
 * sections beside it (see .footerColsGrid), each separated by a
 * vertical rule, right-aligned and flowing toward the brand column
 * rather than trailing loose space after the last section. No product
 * branch has more than a handful of footer.links sections (5 today,
 * across all branches), so this fits one row instead of a stacked
 * layout -- see styles.module.css's own comments for how this degrades
 * to stacked + horizontal rules once columns no longer fit one line.
 */
import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import isInternalUrl from '@docusaurus/isInternalUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useThemeConfig } from '@docusaurus/theme-common';

import styles from './styles.module.css';

type FooterItem = { label: string; to?: string; href?: string; autoAddBaseUrl?: boolean; target?: string };
type FooterColumn = { title?: string; items?: FooterItem[] };

function ExternalIcon(): ReactNode {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

function GithubIcon(): ReactNode {
  return (
    <svg width="19" height="19" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

function YoutubeIcon(): ReactNode {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 5 12 5 12 5s-6 0-7.7.3a2.7 2.7 0 0 0-1.9 1.9A28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9C6 19 12 19 12 19s6 0 7.7-.3a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2Z" />
    </svg>
  );
}

function LinkedInIcon(): ReactNode {
  // viewBox isn't square (448x512) -- scaled to the same 19px height as
  // the other icons, width follows its own aspect ratio so the mark
  // doesn't stretch.
  return (
    <svg width="17" height="19" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true">
      <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" />
    </svg>
  );
}

function XIcon(): ReactNode {
  return (
    <svg width="19" height="19" viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
      <path d="M453.2 112L523.8 112L369.6 288.2L551 528L409 528L297.7 382.6L170.5 528L99.8 528L264.7 339.5L90.8 112L236.4 112L336.9 244.9L453.2 112zM428.4 485.8L467.5 485.8L215.1 152L173.1 152L428.4 485.8z" />
    </svg>
  );
}

const CHOREO_LABS_SOCIAL_LINKS = [
  { label: 'YouTube', href: 'https://www.youtube.com/@choreolabs', icon: <YoutubeIcon /> },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/choreolabs', icon: <LinkedInIcon /> },
  { label: 'X', href: 'https://x.com/choreo_labs', icon: <XIcon /> },
];

function FooterLink({ item }: { item: FooterItem }): ReactNode {
  const { label, to, href, autoAddBaseUrl, target } = item;
  const toUrl = useBaseUrl(to);
  return (
    <Link
      className={styles.footerColLink}
      {...(href ? { href } : { to: toUrl })}
      {...(autoAddBaseUrl === false && { autoAddBaseUrl: false })}
      {...(target && { target })}>
      {label}
      {href && !isInternalUrl(href) && <ExternalIcon />}
    </Link>
  );
}

export default function Footer(): ReactNode {
  const { footer } = useThemeConfig() as { footer?: { links?: FooterColumn[]; copyright?: string } };
  const { siteConfig } = useDocusaurusContext();
  const repoUrl = siteConfig.customFields?.repoUrl as string;
  // The footer is always dark, so it always needs the white mark.
  const logoSrc = useBaseUrl('/img/choreo-labs-mark-white.svg');

  if (!footer) return null;
  const { links, copyright } = footer;

  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.footerBrandCol}>
          <div className={styles.footerBrand}>
            <span className={styles.footerLogoRow}>
              <img className={styles.footerLogo} src={logoSrc} alt="" />
              <span className={styles.footerSiteTitle}>{siteConfig.title}</span>
            </span>
            <p className={styles.footerTagline}>{siteConfig.tagline}</p>
          </div>
          <div className={styles.footerSocial}>
            {[{ label: 'GitHub', href: repoUrl, icon: <GithubIcon /> }, ...CHOREO_LABS_SOCIAL_LINKS].map(({ label, href, icon }) => (
              <a key={label} className={styles.footerSocialBtn} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                {icon}
              </a>
            ))}
          </div>
        </div>

        {links && links.length > 0 && (
          <div className={styles.footerColsGrid}>
            {links.map((column, i) => (
              <div className={styles.footerCol} key={i}>
                {column.title && <div className={styles.footerColTitle}>{column.title}</div>}
                {column.items?.map((item, j) => (
                  <FooterLink key={j} item={item} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.footerBottom}>
        {copyright && <span className={styles.footerCopyright}>{copyright}</span>}
        <div className={styles.footerLegal}>
          <a className={styles.footerLegalLink} href="https://choreolabs.com/privacy-policy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>
          <a className={styles.footerLegalLink} href="https://choreolabs.com/terms-of-use/" target="_blank" rel="noopener noreferrer">
            Terms of Use
          </a>
        </div>
      </div>
    </footer>
  );
}
