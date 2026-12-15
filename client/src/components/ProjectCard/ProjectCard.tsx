import type { Project } from '../../types'

import style from './ProjectCard.module.css';
import { completionYear } from '../../utils/completionDate';

interface ProjectCardProps {
  project: Project
  onSelect: (project: Project) => void
  isAdmin?: boolean
  onDelete?: (id: string) => void;
}

function ProjectCard({ 
    project, 
    onSelect,
    isAdmin = false,
    onDelete 
}: ProjectCardProps) {
    const year = completionYear(project.completionDate);

    const handleDeleteClick =(e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm(`Delete "${project.title}"?`)) {
            onDelete?.(project.id);
        }
    };

    return (
        <article className={style.col} onClick={() => onSelect(project)}>
            <div className={style.card} data-topic={project.topic}>
                {isAdmin && onDelete && (
                    <button className={style.deleteButton} onClick={handleDeleteClick}>
                        ✕
                    </button>
                )}
                <div className={style.gthumb}>
                    <img className={style.gthumbImg} src={project.thumb} alt={project.title} />
                </div>
                <div className={style.cardBody}>
                    <header className={style.cardHeader}>
                        <h3 className={style.cardTitle}>{project.title}</h3>
                        <span className={style.cardYear}>{year ?? 'Ongoing'}</span>
                    </header>
                    <section>
                        <p className={style.cardDescription}>{project.desc}</p>
                        <div className="tags">
                        {project.tags.map((tag) => (
                            <span key={tag} className="tag">{tag}</span>
                        ))}
                        </div>
                    </section>
                </div>
            </div>
        </article>
    )
}

export { ProjectCard }