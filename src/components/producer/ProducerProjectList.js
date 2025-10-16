import React, { useState, useEffect, useContext } from 'react'; // FIX: Added useContext
import { getProducerProjects } from '../../api/mockApi';
import { useAuth } from '../../context/AuthContext';
import ProjectCard from '../common/ProjectCard';
import { ProjectContext } from '../../context/ProjectContext'; // FIX: Added ProjectContext import

// Accept the handlers from the main dashboard page
const ProducerProjectList = ({ onEditProject, onRemoveProject }) => {
    const [myProjects, setMyProjects] = useState([]);
    const { user } = useAuth();
    const { projects } = useContext(ProjectContext); // This line was causing an error before the imports were added

    useEffect(() => {
        if (user) {
            // Filter global projects instead of making a new API call
            const producerProjects = projects.filter(p => p.producer_id === user.id);
            setMyProjects(producerProjects);
        }
    }, [user, projects]); // Re-filter when global projects change

    return (
        <div className="my-projects-section">
            <h3>My Projects</h3>
            <div className="project-list">
                {myProjects.length > 0 ? (
                    myProjects.map(p => (
                        <ProjectCard 
                            key={p.id} 
                            project={p} 
                            isProducerView={true} 
                            // Pass the specific project and ID to the handlers
                            onEdit={() => onEditProject(p)}
                            onRemove={() => onRemoveProject(p.id)}
                        />
                    ))
                ) : (
                    <p>You have not created any projects yet.</p>
                )}
            </div>
        </div>
    );
};

// FIX: Added the missing export statement
export default ProducerProjectList;