import {
	Activity,
	BookOpen,
	Bot,
	Brain,
	Code2,
	Compass,
	FileText,
	FlaskConical,
	FolderKanban,
	Home,
	Image,
	Layers,
	Library,
	type LucideIcon,
	MessageCircle,
	PanelLeft,
	Plus,
	Search,
	Settings,
	Workflow,
} from "lucide-react";
import { useState } from "react";
import type { AppScreen, Theme } from "../types";

type NavigationItem = { id: AppScreen; label: string; icon: LucideIcon };

const groups: { label: string; items: NavigationItem[] }[] = [
	{
		label: "Workspace",
		items: [
			{ id: "home", label: "Home", icon: Home },
			{ id: "conversations", label: "Conversations", icon: MessageCircle },
			{ id: "research", label: "Research", icon: FlaskConical },
			{ id: "design", label: "Design Studio", icon: Image },
			{ id: "app-studio", label: "App Studio", icon: Layers },
			{ id: "development", label: "Development", icon: Code2 },
		],
	},
	{
		label: "Work",
		items: [
			{ id: "projects", label: "Projects", icon: FolderKanban },
			{ id: "agents", label: "Agents & tasks", icon: Bot },
			{ id: "context", label: "Context & handoffs", icon: Workflow },
		],
	},
	{
		label: "Library",
		items: [
			{ id: "knowledge", label: "Knowledge & files", icon: Library },
			{ id: "models", label: "Models & providers", icon: Brain },
			{ id: "multimodal", label: "Multimodal tools", icon: FileText },
			{ id: "specialist", label: "Specialist workflows", icon: Compass },
		],
	},
	{
		label: "System",
		items: [
			{ id: "activity", label: "Activity", icon: Activity },
			{ id: "blueprint", label: "Blueprint UI", icon: BookOpen },
		],
	},
];

type Props = {
	active: AppScreen;
	collapsed: boolean;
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
	theme,
	onCollapse,
	onNavigate,
	onNewSession,
	onSearch,
	onCreateProject,
}: Props) {
	const [closedGroups, setClosedGroups] = useState<string[]>([]);
	function toggleGroup(label: string) {
		setClosedGroups((current) =>
			current.includes(label)
				? current.filter((item) => item !== label)
				: [...current, label],
		);
	}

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

			<div className="sidebar-shortcuts">
				<button
					className="sidebar-action sidebar-action-primary"
					type="button"
					onClick={onNewSession}
					title="New session"
				>
					<Plus size={17} strokeWidth={1.8} />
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
				<button
					className={`sidebar-action${active === "knowledge" ? " is-active" : ""}`}
					type="button"
					onClick={() => onNavigate("knowledge")}
					title="Library"
				>
					<Library size={17} strokeWidth={1.7} />
					<span>Library</span>
				</button>
				<button
					className={`sidebar-action${active === "activity" ? " is-active" : ""}`}
					type="button"
					onClick={() => onNavigate("activity")}
					title="Activity"
				>
					<Activity size={17} strokeWidth={1.7} />
					<span>Activity</span>
				</button>
			</div>

			<div className="sidebar-project-heading">
				<span>Projects</span>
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
			{!collapsed && (
				<button
					className={`sidebar-project-link${active === "projects" ? " is-active" : ""}`}
					type="button"
					onClick={() => onNavigate("projects")}
				>
					<span className="project-dot" />
					Coastal access <span className="demo-dot-label">Demo</span>
				</button>
			)}

			<nav className="sidebar-navigation">
				{groups.map((group) => {
					const isClosed = closedGroups.includes(group.label);
					return (
						<section className="nav-group" key={group.label}>
							<button
								className="nav-group-title"
								type="button"
								onClick={() => toggleGroup(group.label)}
								aria-expanded={!isClosed}
								title={group.label}
							>
								<span>{group.label}</span>
								<span className="nav-group-line" />
							</button>
							{!isClosed &&
								group.items.map(({ id, label, icon: Icon }) => (
									<button
										className={`nav-item${active === id ? " is-active" : ""}`}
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
						</section>
					);
				})}
			</nav>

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
