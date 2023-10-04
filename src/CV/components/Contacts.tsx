import React from 'react';
import {ReactComponent as MailIcon} from "../assets/mail.svg";
import {ReactComponent as PhoneIcon} from "../assets/phone.svg";
import {ReactComponent as LinkedInIcon} from "../assets/linkedin.svg";
import {ReactComponent as GitHubIcon} from "../assets/github.svg";
import {ReactComponent as TelegramIcon} from "../assets/telegram.svg";
import {ReactComponent as WebSiteIcon} from "../assets/website.svg";

const Contacts = () => {
  return (
    <div className="info-block" id="contacts">
      <div className="contacts-content">
        <div>
          <MailIcon/>
          serhiidenysiuk22@gmail.com
        </div>
        <div>
          <PhoneIcon/>
          +380680030332
        </div>
        <div>
          <TelegramIcon/>
          @green_201
        </div>
      </div>
      <div className="contacts-content">
        <div>
          <LinkedInIcon/>
          <a href="https://www.linkedin.com/in/serhii-denysiuk-5554a9224/">https://www.linkedin.com/in/serhii-denysiuk-5554a9224/</a>
        </div>
        <div>
          <GitHubIcon/>
          <a href="https://github.com/SerhiiDenysiuk23">https://github.com/SerhiiDenysiuk23</a>
        </div>
        <div>
          <WebSiteIcon/>
          <a href="https://serhiidenysiukportfolio.netlify.app/">https://serhiidenysiukportfolio.netlify.app/</a>
        </div>
      </div>
    </div>
  );
};

export default Contacts;