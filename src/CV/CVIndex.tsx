import React from 'react';
import './styles/cv-styles.scss'
import Summary from "./components/Summary";
import Contacts from "./components/Contacts";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Education from "./components/Education";
import Languages from "./components/Languages";

const CvIndex = () => {
  return (
    <main>
      <Summary/>
      <Contacts/>
      <Skills/>
      <Projects/>
      <Education/>
      <Languages/>
    </main>
  );
};

export default CvIndex;