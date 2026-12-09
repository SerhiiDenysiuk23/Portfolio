import type { Contacts as ContactsData } from '@/types/content';
import MailIcon from './icons/MailIcon';
import PhoneIcon from './icons/PhoneIcon';
import LinkedInIcon from './icons/LinkedInIcon';
import GitHubIcon from './icons/GitHubIcon';
import TelegramIcon from './icons/TelegramIcon';
import WebSiteIcon from './icons/WebSiteIcon';

/**
 * `showPhone` is only true on the admin-only print page: the phone number must
 * not be in the public page's HTML at all (hiding it with CSS wouldn't be enough).
 */
const Contacts = ({ contacts, showPhone }: { contacts: ContactsData; showPhone: boolean }) => {
  return (
    <div className="info-block" id="contacts">
      <div className="contacts-content">
        <div>
          <MailIcon />
          {contacts.email}
        </div>
        {showPhone && (
          <div>
            <PhoneIcon />
            {contacts.phone}
          </div>
        )}
        <div>
          <TelegramIcon />@{contacts.telegram}
        </div>
      </div>
      <div className="contacts-content">
        <div>
          <LinkedInIcon />
          <a href={contacts.linkedin}>{contacts.linkedin}</a>
        </div>
        <div>
          <GitHubIcon />
          <a href={contacts.github}>{contacts.github}</a>
        </div>
        <div>
          <WebSiteIcon />
          <a href={contacts.website}>{contacts.website}</a>
        </div>
      </div>
    </div>
  );
};

export default Contacts;
