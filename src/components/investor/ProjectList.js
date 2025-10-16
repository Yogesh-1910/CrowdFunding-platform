import React, { useContext } from 'react';
import { ProjectContext } from '../../context/ProjectContext';
import ProjectCard from '../common/ProjectCard';

// The component now accepts a 'filter' prop
const ProjectList = ({ filter }) => {
  const { projects, loading } = useContext(ProjectContext);

  // Filter the projects based on the prop before rendering
  const filteredProjects = projects.filter(project => {
    if (filter === 'all') return true;
    return project.category === filter;
  });

  if (loading) {
    return <p>Loading projects...</p>;
  }

  return (
    <div className="project-list">
      {filteredProjects.length > 0 ? (
        filteredProjects.map(project => (
          <ProjectCard key={project.id} project={project} />
        ))
      ) : (
        <p>No projects found in this category.</p>
      )}
    </div>
  );
};

export default ProjectList;