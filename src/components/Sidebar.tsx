import {
	Activity,
	ChevronDown,
	FolderOpen,
	Library,
	type LucideIcon,
	PanelLeft,
	Plus,
	Search,
	Settings,
	SquarePen,
} from "lucide-react";
import { useState } from "react";
import type { AppScreen, LocalProject, Theme } from "../types";

type NavigationItem = { id: AppScreen; label: string; icon: LucideIcon };

const navigationItems: NavigationItem[] = [
	{ id: "knowledge", label: "Library", icon: Library },
	{ id: "activity", label: "Activity", icon: Activity },
];

type Props = {
	active: AppScreen;
	collapsed: boolean;
	projects: LocalProject[];
	theme: Theme;
	onCollapse: () => void;
	onNavigate: (screen: AppScreen) => void;
	onNewSession: () => void;
	onSearch: () => void;
	onCreateProject: () => void;
};

export function Sidebar({
	active,
	collapsed,
	projects,
	theme,
	onCollapse,
	onNavigate,
	onNewSession,
	onSearch,
	onCreateProject,
}: Props) {
	const [projectsOpen, setProjectsOpen] = useState(false);

	return (
		<aside
			className={`sidebar${collapsed ? " sidebar-collapsed" : ""}`}
			aria-label="Jael navigation"
		>
			<div className="sidebar-brand-row">
				<button
					className="brand-button"
					type="button"
					onClick={() => onNavigate("home")}
					aria-label="Jael home"
				>
					<img
						className="brand-logo"
						src={
							theme === "dark" ? "/jael-logo-dark.png" : "/jael-logo-light.png"
						}
						alt="Jael"
					/>
				</button>
				<button
					className="icon-button sidebar-toggle"
					type="button"
					onClick={onCollapse}
					aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
					title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
				>
					<PanelLeft size={17} strokeWidth={1.7} />
				</button>
			</div>

			<nav className="sidebar-shortcuts" aria-label="Primary">
				<button
					className="sidebar-action sidebar-action-primary"
					type="button"
					onClick={onNewSession}
					title="New chat"
				>
					<SquarePen size={17} strokeWidth={1.8} />
					<span>New chat</span>
				</button>
				<button
					className="sidebar-action"
					type="button"
					onClick={onSearch}
					title="Search"
				>
					<Search size={17} strokeWidth={1.7} />
					<span>Search</span>
					<kbd>Ctrl K</kbd>
				</button>
				{navigationItems.map(({ id, label, icon: Icon }) => (
					<button
						className={`sidebar-action${active === id ? " is-active" : ""}`}
						type="button"
						key={id}
						onClick={() => onNavigate(id)}
						aria-current={active === id ? "page" : undefined}
						title={label}
					>
						<Icon size={17} strokeWidth={1.7} />
						<span>{label}</span>
					</button>
				))}
			</nav>

			<div className="sidebar-project-heading">
				<button
					className="sidebar-project-toggle"
					type="button"
					onClick={() => setProjectsOpen((open) => !open)}
					aria-expanded={projectsOpen}
					title="Recent projects"
				>
					<span>Recent projects</span>
					<ChevronDown
						size={14}
						className={
							projectsOpen ? "project-chevron is-open" : "project-chevron"
						}
					/>
				</button>
				<button
					className="icon-button tiny"
					type="button"
					onClick={onCreateProject}
					aria-label="New project"
					title="New project"
				>
					<Plus size={16} />
				</button>
			</div>
			{projectsOpen && !collapsed && (
				<div className="sidebar-project-list">
					{projects.slice(0, 5).map((project) => (
						<button
							className={`sidebar-project-link${active === "projects" ? " is-active" : ""}`}
							key={project.id}
							type="button"
							onClick={() => onNavigate("projects")}
							title={project.name}
						>
							<FolderOpen size={15} strokeWidth={1.7} />
							<span className="project-name">{project.name}</span>
							<span className="demo-dot-label">Demo</span>
						</button>
					))}
					{projects.length === 0 && (
						<p className="sidebar-project-empty">No projects yet</p>
					)}
				</div>
			)}

			<div className="sidebar-spacer" />
			<div className="sidebar-footer">
				<button
					className={`sidebar-action${active === "settings" ? " is-active" : ""}`}
					type="button"
					onClick={() => onNavigate("settings")}
					title="Settings"
				>
					<Settings size={17} strokeWidth={1.7} />
					<span>Settings</span>
				</button>
				<button
					className="profile-button"
					type="button"
					onClick={() => onNavigate("settings")}
					title="Local profile"
				>
					<span className="profile-avatar">J</span>
					<span>Local profile</span>
					<span className="profile-chevron">⌄</span>
				</button>
			</div>
		</aside>
	);
}
