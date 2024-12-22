import React from 'react';
import {ReactComponent as LocationIcon} from "../assets/location.svg";

const Summary = () => {
  return (
    <div>
      <h1>Serhii Denysiuk</h1>
      <h2>FRONT-END DEVELOPER</h2>
      <span id="location"><LocationIcon/> Zhytomyr, Ukraine</span>
      <div id="summary">{
        `
        I have over 2.5 years experience in web application development, specializing in front-end with React and TypeScript, and back-end with ASP.Net and Next.Js. My skills include working with MongoDB and MSSQL databases and creating responsive interfaces using SCSS. I am ready for new challenges and eager to learn modern technologies.
        `
      }
      </div>
    </div>
  );
};

export default Summary;