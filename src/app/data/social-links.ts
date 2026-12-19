import { Github, Linkedin, Mail, type IconNode } from 'lucide';
import { EMAIL, GITHUB_URL, GITHUB_USER, LINKEDIN_URL } from './site';

export interface SocialLink {
  title: string;
  badge: string;
  handle: string;
  claim: string;
  href: string;
  external: boolean;
  icon: IconNode;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    title: 'Email',
    badge: '01',
    handle: EMAIL,
    claim: 'The quickest way to reach me about a role or a project.',
    href: `mailto:${EMAIL}`,
    external: false,
    icon: Mail,
  },
  {
    title: 'GitHub',
    badge: '02',
    handle: `github.com/${GITHUB_USER}`,
    claim: 'Source code for my public projects, from AI search to full-stack apps.',
    href: GITHUB_URL,
    external: true,
    icon: Github,
  },
  {
    title: 'LinkedIn',
    badge: '03',
    handle: 'linkedin.com/in/ahmad-kollab',
    claim: 'My experience, training and professional updates.',
    href: LINKEDIN_URL,
    external: true,
    icon: Linkedin,
  },
];
