/**
 * Ejected from @docusaurus/theme-classic, following docs-integrator's
 * single-header layout without its search, product/version segment and
 * text links:
 *
 *   logo zone  -- mobile toggle and logo
 *   right zone -- after the vertical rule: the color-mode toggle, then the
 *                 `position: 'right'` items in config order (GitHub,
 *                 Demo Site)
 *
 * Below 997px the GitHub icon and the Demo Site button are hidden
 * (custom.css) and the mobile menu panel carries them instead.
 *
 * Original: node_modules/@docusaurus/theme-classic/lib/theme/Navbar/Content/index.js
 * Keep this file in sync if you bump the @docusaurus/theme-classic major version.
 */
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { useThemeConfig, ErrorCauseBoundary, ThemeClassNames } from '@docusaurus/theme-common';
import { splitNavbarItems, useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import NavbarItem, { type Props as NavbarItemConfig } from '@theme/NavbarItem';
import NavbarColorModeToggle from '@theme/Navbar/ColorModeToggle';
import NavbarMobileSidebarToggle from '@theme/Navbar/MobileSidebar/Toggle';
import NavbarLogo from '@theme/Navbar/Logo';

import styles from './styles.module.css';

function useNavbarItems(): NavbarItemConfig[] {
  return (useThemeConfig() as { navbar: { items: NavbarItemConfig[] } }).navbar.items;
}

function NavbarItems({ items }: { items: NavbarItemConfig[] }): ReactNode {
  return (
    <>
      {items.map((item, i) => (
        <ErrorCauseBoundary
          key={i}
          onError={(error) =>
            new Error(
              `A theme navbar item failed to render.
Please double-check the following navbar item (themeConfig.navbar.items) of your Docusaurus config:
${JSON.stringify(item, null, 2)}`,
              { cause: error },
            )
          }>
          <NavbarItem {...item} />
        </ErrorCauseBoundary>
      ))}
    </>
  );
}

export default function NavbarContent(): ReactNode {
  const mobileSidebar = useNavbarMobileSidebar();
  const [, rightItems] = splitNavbarItems(useNavbarItems());
  return (
    <div className="navbar__inner">
      <div className={clsx(ThemeClassNames.layout.navbar.containerLeft, 'navbar__items', styles.logoZone)}>
        {!mobileSidebar.disabled && <NavbarMobileSidebarToggle />}
        <NavbarLogo />
      </div>
      <div className={clsx(ThemeClassNames.layout.navbar.containerRight, 'navbar__items navbar__items--right', styles.rightZone)}>
        <NavbarColorModeToggle className={styles.colorModeToggle} />
        <NavbarItems items={rightItems} />
      </div>
    </div>
  );
}
