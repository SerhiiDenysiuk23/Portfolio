import React from 'react';
import {ReactComponent as LocationIcon} from "../assets/location.svg";

const Summary = () => {
  return (
    <div>
      <h1>Serhii Denysiuk</h1>
      <h2>React / .NET DEVELOPER</h2>
      <span id="location"><LocationIcon/> Zhytomyr, Ukraine</span>
      <div id="summary">{
        "Hello, my name is Serhii, and I am a full-stack developer from Zhytomyr, Ukraine.\n" +
        "My calling is to create magic through code.\n" +
        "My experience in development, especially in teamwork, allows me to collaborate effectively and enhance projects alongside other professionals.\n" +
        "I am always ready for new challenges and opportunities in the world of software development!"
      }
      </div>
    </div>
  );
};

export default Summary;