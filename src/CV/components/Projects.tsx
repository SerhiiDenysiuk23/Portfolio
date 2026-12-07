import React from 'react';
import {default as projectList} from "../../data/project-list.json"
import ProjectItem from "./ProjectItem";


const pickedProjectNames: string[] = ["Cardmates", "Gladiators", "Tech Store", "Re-Tech", "e-orenda", "Money Manager"]

const Projects = () => {
  const projects = projectList.filter(x => pickedProjectNames.includes(x.name))
  const reversed = projects
  return (
    <div className="info-block" id="projects">
      <h3>Projects</h3>
      {
        reversed.map(item =>
          <ProjectItem key={item.name} project={item}/>
        )
      }
      More in my portfolio: <a href={'https://serhiidenysiukportfolio.netlify.app/'}>https://serhiidenysiukportfolio.netlify.app</a>
    </div>
  );
};

export default Projects;