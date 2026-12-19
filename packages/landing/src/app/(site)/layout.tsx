import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';

const GITHUB = 'https://github.com/hieudoanm/open.tear.off.calendar';
const LOGO =
  process.env.NODE_ENV === 'production'
    ? '/open.tear.off.calendar/icon.svg'
    : '/icon.svg';
const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Setup', href: '#setup' },
  { label: 'Downloads', href: '/downloads/' },
  { label: 'Calendar', href: '/calendar/' },
];

const SiteLayout: FC<{ children: ReactNode }> = ({ children }) => (
  <>
    <Navbar
      name="Tear-off Calendar"
      logoSrc={LOGO}
      links={NAV_LINKS}
      githubUrl={GITHUB}
    />
    {children}
    <Footer
      name="Tear-off Calendar"
      tagline="Old phone, new calendar · MIT"
      githubUrl={GITHUB}
    />
  </>
);

export default SiteLayout;
