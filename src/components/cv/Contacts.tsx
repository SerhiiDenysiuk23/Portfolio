import MailIcon from "./icons/MailIcon";
import PhoneIcon from "./icons/PhoneIcon";
import LinkedInIcon from "./icons/LinkedInIcon";
import GitHubIcon from "./icons/GitHubIcon";
import TelegramIcon from "./icons/TelegramIcon";
import WebSiteIcon from "./icons/WebSiteIcon";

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