import {
	ArrowUpRight,
	Bell,
	ChevronDown,
	Folder,
	Moon,
	MoreHorizontal,
	Plus,
	Search,
	Sun,
} from "lucide-react";
import { useState } from "react";
import { type AppScreen, type SidebarPanel, screenDefinitions } from "../types";

const workspaceMenuItems: {
	label: string;
	detail: string;
	screen?: AppScreen;
	panel?: SidebarPanel;
	external?: boolean;
}[] = [
	{ label: "Workspace tools", detail: "Open", panel: "workspaces" },
	{ label: "All capabilities", detail: "Explore", screen: "blueprint" },
	{ label: "Example workflows", detail: "Try a task", screen: "specialist" },
	{
		label: "Files",
		detail: "Knowledge & Files",
		screen: "knowledge",
		external: true,
	},
	{
		label: "Knowledge",
		detail: "Source notebook",
		screen: "knowledge",
		external: true,
	},
	{
		label: "Voice",
		detail: "Voice session",
		screen: "multimodal",
		external: true,
	},
	{
		label: "Computer use",
		detail: "Window interaction",
		screen: "specialist",
		external: true,
	},
	{
		label: "Evaluation",
		detail: "Compare outputs",
		screen: "blueprint",
		external: true,
	},
	{
		label: "Sharing",
		detail: "Project access",
		screen: "projects",
		external: true,
	},
	{
		label: "Activity",
		detail: "Project history",
		screen: "activity",
		external: true,
	},
	{
		label: "Automation",
		detail: "Weekly timetable check",
		screen: "agents",
		external: true,
	},
	{ label: "Developer handoff", detail: "UI guide", screen: "blueprint" },
	{ label: "About this preview", detail: "", screen: "settings" },
];

type Props = {
	screen: AppScreen;
	theme: "dark" | "light";
	onSearch: () => void;
	onNavigate: (screen: AppScreen) => void;
	onOpenPanel: (panel: SidebarPanel) => void;
	onCreateProject: () => void;
	onToggleTheme: () => void;
	onToast: (message: string) => void;
};

export function Header({
	screen,
	theme,
	onSearch,
	onNavigate,
	onOpenPanel,
	onCreateProject,
	onToggleTheme,
	onToast,
}: Props) {
	const [workspaceOpen, setWorkspaceOpen] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const title =
		screenDefinitions.find((item) => item.id === screen)?.label ?? "Home";
	return (
		<header className="workspace-header">
			<div className="header-context">
				<div className="header-workspace-wrap">
					<button
						type="button"
						className="workspace-switcher"
						aria-haspopup="dialog"
						aria-expanded={workspaceOpen}
						onClick={() => setWorkspaceOpen((open) => !open)}
					>
						<Folder size={16} strokeWidth={1.7} />
						<span>Personal workspace</span>
						<ChevronDown size={14} />
					</button>
					{workspaceOpen && (
						<div
							className="header-popover workspace-popover"
							role="dialog"
							aria-label="Switch workspace"
						>
							<div className="header-popover-heading">
								<h2>Switch workspace</h2>
								<button
									type="button"
									aria-label="Close menu"
									onClick={() => setWorkspaceOpen(false)}
								>
									×
								</button>
							</div>
							<button
								type="button"
								className="popover-item is-selected"
								aria-label="Personal workspace Current"
								onClick={() => setWorkspaceOpen(false)}
							>
								<span>
									Personal workspace<small>Current</small>
								</span>
								<ArrowUpRight size={15} aria-hidden="true" />
							</button>
							<button
								type="button"
								className="popover-item"
								onClick={() => {
									setWorkspaceOpen(false);
									onNavigate("projects");
								}}
							>
								All projects
							</button>
							<button
								type="button"
								className="popover-item"
								onClick={() => {
									setWorkspaceOpen(false);
									onCreateProject();
								}}
							>
								<Plus size={15} aria-hidden="true" /> New project
							</button>
						</div>
					)}
				</div>
				{screen !== "home" && (
					<>
						<span className="breadcrumb-divider">/</span>
						<span className="header-page-name">{title}</span>
					</>
				)}
			</div>
			<div className="header-actions">
				<button
					type="button"
					className="connection-status"
					title="Workspace status: Offline"
					onClick={() =>
						onToast(
							"This local preview is offline; no model or provider is connected.",
						)
					}
				>
					<span className="status-dot-muted" />
					Offline
				</button>
				<button
					type="button"
					className="header-jump"
					aria-label="Jump to"
					title="Jump to (Ctrl K)"
					onClick={onSearch}
				>
					<Search size={16} strokeWidth={1.8} />
					<span>Jump to</span>
					<kbd>Ctrl K</kbd>
				</button>
				<button
					type="button"
					className="icon-button header-icon"
					aria-label={
						theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
					}
					title={
						theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
					}
					onClick={onToggleTheme}
				>
					{theme === "dark" ? (
						<Sun size={18} strokeWidth={1.7} />
					) : (
						<Moon size={18} strokeWidth={1.7} />
					)}
				</button>
				<button
					type="button"
					className="icon-button header-icon"
					aria-label="Notifications"
					title="Notifications"
					data-keep-nav-panel
					aria-haspopup="dialog"
					onClick={() => onOpenPanel("notifications")}
				>
					<Bell size={18} strokeWidth={1.7} />
				</button>
				<div className="header-menu-wrap">
					<button
						type="button"
						className="icon-button header-icon"
						aria-label="More options"
						title="More options"
						aria-expanded={menuOpen}
						onClick={() => setMenuOpen((open) => !open)}
					>
						<MoreHorizontal size={20} />
					</button>
					{menuOpen && (
						<div
							className="header-popover header-menu"
							role="dialog"
							aria-label="Workspace menu"
						>
							<div className="header-popover-heading">
								<h2>Workspace menu</h2>
								<button
									type="button"
									aria-label="Close menu"
									onClick={() => setMenuOpen(false)}
								>
									×
								</button>
							</div>
							{workspaceMenuItems.map((item) => (
								<button
									className="popover-item header-menu-item"
									key={item.label}
									type="button"
									onClick={() => {
										setMenuOpen(false);
										if (item.panel) onOpenPanel(item.panel);
										else if (item.screen) onNavigate(item.screen);
									}}
								>
									<span className="header-menu-label">
										{item.label}
										{item.detail && <small>{item.detail}</small>}
									</span>
									<span className="header-menu-arrow" aria-hidden="true">
										{item.external ? "↗" : "›"}
									</span>
								</button>
							))}
						</div>
					)}
				</div>
			</div>
		</header>
	);
}
