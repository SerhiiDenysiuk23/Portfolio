import Link from 'next/link';
import type { Contacts } from '@/types/content';
import { displayUrl } from '@/lib/format';
import TelegramIcon from './icons/TelegramIcon';
import EmailIcon from './icons/EmailIcon';
import GithubIcon from './icons/GithubIcon';
import PhoneIcon from './icons/PhoneIcon';
import LinkedInIcon from './icons/LinkedInIcon';
import CvIcon from './icons/CvIcon';

const Footer = ({ contacts }: { contacts: Contacts }) => {
  return (
    <footer>
      <section id="contacts" className="container">
        <h2>Contacts</h2>
        <div>
          <a target="_blank" rel="noopener noreferrer" href={contacts.linkedin}>
            <LinkedInIcon />
            <div>{displayUrl(contacts.linkedin)}</div>
          </a>
          <a href={`mailto:${contacts.email}`}>
            <EmailIcon />
            <div>{contacts.email}</div>
          </a>
          <a target="_blank" rel="noopener noreferrer" href={contacts.github}>
            <GithubIcon />
            <div>{displayUrl(contacts.github)}</div>
          </a>
          <a href={`tel:${contacts.phone}`}>
            <PhoneIcon />
            <div>{contacts.phone}</div>
          </a>
          <a target="_blank" rel="noopener noreferrer" href={`https://t.me/${contacts.telegram}`}>
            <TelegramIcon />
            <div>@{contacts.telegram}</div>
          </a>
          <Link href="/cv">
            <CvIcon />
            <div>CV</div>
          </Link>
        </div>
      </section>
    </footer>
  );
};

export default Footer;
