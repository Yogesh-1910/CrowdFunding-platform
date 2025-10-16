import React, { useState, useContext } from 'react';
import CreateListingForm from '../components/producer/CreateListingForm';
import ProducerProjectList from '../components/producer/ProducerProjectList';
import PreviousPerformance from '../components/producer/PreviousPerformance'; // <-- IMPORT
import { removeProject } from '../api/mockApi';
import { ProjectContext } from '../context/ProjectContext';

const ProducerDashboard = () => {
  const { refreshProjects } = useContext(ProjectContext);
  const [projectToEdit, setProjectToEdit] = useState(null);

  const handleRemoveProject = async (projectId) => {
    if (window.confirm("Are you sure you want to remove this project? This action cannot be undone.")) {
        await removeProject(projectId);
        await refreshProjects();
    }
  };

  return (
    <div className="container dashboard-container">
      <h2>Producer Dashboard</h2>
      <CreateListingForm 
        projectToEdit={projectToEdit}
        onFinishedEditing={() => setProjectToEdit(null)}
      />
      <ProducerProjectList 
        onEditProject={(project) => setProjectToEdit(project)}
        onRemoveProject={handleRemoveProject}
      />
      <PreviousPerformance /> {/* <-- ADD THE NEW COMPONENT HERE */}
    </div>
  );
};

export default ProducerDashboard;