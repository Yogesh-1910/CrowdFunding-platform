import React, { createContext, useState, useEffect, useCallback } from 'react';
import { getProjects, createProject } from '../api/mockApi';

export const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Wrap the fetch logic in a useCallback to prevent re-creation
  const refreshProjects = useCallback(async () => {
    setLoading(true);
    try {
      const projectsData = await getProjects();
      setProjects(projectsData);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch projects on initial load
  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  const addProject = async (projectData) => {
    try {
      await createProject(projectData);
      await refreshProjects(); // After adding, refresh the list
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  return (
    <ProjectContext.Provider value={{ projects, addProject, loading, refreshProjects }}>
      {children}
    </ProjectContext.Provider>
  );
};