import {
	Activity,
	ChevronDown,
	FolderOpen,
	LayoutGrid,
	Library,
	type LucideIcon,
	PanelLeft,
	Plus,
	Search,
	Settings,
	SquarePen,
} from "lucide-react";
import { useState } from "react";
import type { AppScreen, LocalProject, SidebarPanel, Theme } from "../types";

type NavigationItem = { id: AppScreen; label: string; icon: LucideIcon };

const navigationItems: NavigationItem[] = [
	{ id: "knowledge", label: "Library", icon: Library },
	{ id: "activity", label: "Activity", icon: Activity },
];

type Props = {
	active: AppScreen;
	collapsed: boolean;
	projects: LocalProject[];
	profileName: string;
	openPanel: SidebarPanel | null;
	theme: Theme;
	onCollapse: () => void;
	onNavigate: (screen: AppScreen) => void;
	onOpenPanel: (panel: SidebarPanel) => void;
	onNewSession: () => void;
	onSearch: () => void;
	onCreateProject: () => void;
};

export function Sidebar({
	active,
	collapsed,
	projects,
	profileName,
	openPanel,
	theme,
	onCollapse,
	onNavigate,
	onOpenPanel,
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
					title="New session"
				>
					<SquarePen size={17} strokeWidth={1.8} />
					<span>New session</span>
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
						onClick={() =>
							onOpenPanel(id === "knowledge" ? "library" : "activity")
						}
						aria-expanded={
							openPanel === (id === "knowledge" ? "library" : "activity")
						}
						title={label}
					>
						<Icon size={17} strokeWidth={1.7} />
						<span>{label}</span>
					</button>
				))}
				<button
					className={`sidebar-action${openPanel === "workspaces" ? " is-active" : ""}`}
					type="button"
					aria-expanded={openPanel === "workspaces"}
					title="Workspaces"
					onClick={() => onOpenPanel("workspaces")}
				>
					<LayoutGrid size={17} strokeWidth={1.7} />
					<span>Workspaces</span>
					<ChevronDown size={14} className="sidebar-action-chevron" />
				</button>
			</nav>

			<div className="sidebar-project-heading">
				<button
					className="sidebar-project-toggle"
					type="button"
					onClick={() => setProjectsOpen((open) => !open)}
					aria-expanded={projectsOpen}
					title="Projects"
				>
					<span>Projects</span>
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
					className={`sidebar-action${openPanel === "settings" ? " is-active" : ""}`}
					type="button"
					onClick={() => onOpenPanel("settings")}
					aria-expanded={openPanel === "settings"}
					title="Settings"
				>
					<Settings size={17} strokeWidth={1.7} />
					<span>Settings</span>
				</button>
				<button
					className={`profile-button${openPanel === "profile" ? " is-active" : ""}`}
					type="button"
					onClick={() => onOpenPanel("profile")}
					aria-expanded={openPanel === "profile"}
					title={profileName || "Local profile"}
				>
					<span className="profile-avatar">{profileName.charAt(0) || "J"}</span>
					<span>{profileName || "Local profile"}</span>
					<span className="profile-chevron">⌄</span>
				</button>
			</div>
		</aside>
	);
}
