import type { Contacts } from '@/types/content';
import { displayUrl } from '@/lib/format';
import CvDownload from './CvDownload';
import { ArrowUpRightIcon, DownloadIcon, GithubIcon, LinkedInIcon, MailIcon, PhoneIcon, TelegramIcon } from './Icons';

/** "https://www.linkedin.com/in/serhii-denysiuk-5554a9224/" -> "serhii-denysiuk" */
const linkedInName = (url: string) =>
  displayUrl(url)
    .replace(/^linkedin\.com\/in\//, '')
    .replace(/-[a-z0-9]*\d[a-z0-9]*$/i, '');

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Lets a long email wrap after the "@" on narrow screens instead of mid-word. */
const breakableEmail = (email: string) => {
  const at = email.indexOf('@');
  if (at < 0) return email;
  return (
    <>
      {email.slice(0, at + 1)}
      <wbr />
      {email.slice(at + 1)}
    </>
  );
};

// All channels look the same; only the order nudges: the ones answered fastest
// (Telegram, phone, LinkedIn) come first, email last. GitHub and the CV are not
// ways to reach me, so they sit in the line below.
const Contact = ({ contacts }: { contacts: Contacts }) => {
  const channels = [
    { href: `https://t.me/${contacts.telegram}`, label: 'Telegram', value: `@${contacts.telegram}`, icon: <TelegramIcon />, props: external },
    { href: `tel:${contacts.phone.replace(/[^+\d]/g, '')}`, label: 'Phone', value: contacts.phone, icon: <PhoneIcon />, props: {} },
    { href: contacts.linkedin, label: 'LinkedIn', value: linkedInName(contacts.linkedin), icon: <LinkedInIcon />, props: external },
    { href: `mailto:${contacts.email}`, label: 'Email', value: breakableEmail(contacts.email), icon: <MailIcon />, props: {} },
  ];

  return (
    <div className="contact">
      <ul className="contact__channels">
        {channels.map((channel) => (
          <li key={channel.label}>
            <a
              href={channel.href}
              className="channel"
              data-track-type="contact_click"
              data-track-target={channel.label.toLowerCase()}
              {...channel.props}
            >
              <span className="channel__icon">{channel.icon}</span>
              <span className="channel__text">
                <span className="channel__label">{channel.label}</span>
                <span className="channel__value">{channel.value}</span>
              </span>
              <ArrowUpRightIcon className="channel__arrow" />
            </a>
          </li>
        ))}
      </ul>

      <div className="contact__more">
        <a href={contacts.github} data-track-type="contact_click" data-track-target="github" {...external}>
          <GithubIcon /> {displayUrl(contacts.github)}
        </a>
        <CvDownload className="button button--small" place="contact">
          <DownloadIcon /> Download CV
        </CvDownload>
      </div>
    </div>
  );
};

export default Contact;
