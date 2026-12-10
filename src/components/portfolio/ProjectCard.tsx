'use client';

import React from 'react';
import type { ProjectType } from "@/types/content";
import GithubIcon from "./icons/GithubIcon";
import WebIcon from "./icons/WebIcon";


const ProjectCard: React.FC<{project: ProjectType}> = ({project}) => {
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [expandedInfo, setExpandedInfo] = React.useState(project.description)

  const handleDescriptionClick = () => {
    setExpandedInfo(project.description)
    setIsExpanded(prevState => !prevState)
  }
  const handleStackClick = () => {
    setExpandedInfo(project.stack.join(", "))
    setIsExpanded(prevState => !prevState)
  }

  return (
    <div onMouseLeave={() => {setIsExpanded(false)}} className={'card'}>
      <div className={'card__image'}>
        {project.screenshotUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- plain img keeps the existing card layout
          <img src={project.screenshotUrl} alt={`${project.name} screenshot`}/>
        ) : (
          <div className={'card__placeholder'}>{project.name}</div>
        )}
      </div>
      <div className={'card__content'}>
        <div className={'card__name'}>{project.name}</div>
        <div className={'card__url-icons'}>
          {
            project.deployLink &&
            <a target="_blank" rel="noopener noreferrer" href={project.deployLink}><WebIcon/></a>
          }

          {
            project.githubLink &&
            <a target="_blank" rel="noopener noreferrer" href={project.githubLink}><GithubIcon/></a>
          }
        </div>

        <div className={`card__description ${isExpanded ? 'card__description__expanded' : ''}`}>
          <div>{expandedInfo}</div>
          <span onClick={handleDescriptionClick}>Description {isExpanded ? "▼" : "▲"}</span>
          <span onClick={handleStackClick}>Stack {isExpanded ? "▼" : "▲"}</span>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;