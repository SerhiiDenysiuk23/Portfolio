import type { Profile } from '@/types/content';
import CvDownload from './CvDownload';
import { DownloadIcon, GithubIcon, LinkedInIcon, MapPinIcon } from './Icons';

const Hero = ({ profile }: { profile: Profile }) => (
  <section className="hero" aria-labelledby="hero-title">
    <div className="container">
      <p className="hero__eyebrow">
        <span>{profile.cvTitle}</span>
        <span className="hero__location">
          <MapPinIcon /> {profile.location}
        </span>
      </p>
      <h1 id="hero-title" className="hero__title">
        {profile.fullName}
      </h1>
      <p className="hero__lead">{profile.about}</p>

      <div className="hero__actions">
        <CvDownload className="button button--primary" place="hero">
          <DownloadIcon /> Download CV
        </CvDownload>
        <a className="button" href="#contact">
          Get in touch
        </a>
        <div className="hero__social">
          <a
            href={profile.contacts.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            data-track-type="contact_click"
            data-track-target="github"
          >
            <GithubIcon />
          </a>
          <a
            href={profile.contacts.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            data-track-type="contact_click"
            data-track-target="linkedin"
          >
            <LinkedInIcon />
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
