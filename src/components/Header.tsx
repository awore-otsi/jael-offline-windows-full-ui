import {
	Bell,
	ChevronDown,
	Folder,
	MoreHorizontal,
	Search,
} from "lucide-react";
import { useState } from "react";
import { type AppScreen, screenDefinitions } from "../types";

type Props = {
	screen: AppScreen;
	onSearch: () => void;
	onNavigate: (screen: AppScreen) => void;
	onToast: (message: string) => void;
};

export function Header({ screen, onSearch, onNavigate, onToast }: Props) {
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
						aria-expanded={workspaceOpen}
						onClick={() => setWorkspaceOpen((open) => !open)}
					>
						<Folder size={16} strokeWidth={1.7} />
						<span>Personal workspace</span>
						<ChevronDown size={14} />
					</button>
					{workspaceOpen && (
						<div className="header-popover workspace-popover">
							<p className="popover-label">WORKSPACES</p>
							<button
								type="button"
								className="popover-item is-selected"
								onClick={() => setWorkspaceOpen(false)}
							>
								<span className="workspace-dot" />
								Personal workspace <span className="demo-dot-label">Local</span>
							</button>
							<button
								type="button"
								className="popover-item"
								onClick={() => {
									setWorkspaceOpen(false);
									onToast("Teams are unavailable without a backend.");
								}}
							>
								Create a workspace <span>Unavailable</span>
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
					onClick={() =>
						onToast(
							"This UI preview runs no service health checks; no model or gateway is connected.",
						)
					}
				>
					<span className="status-dot-muted" />
					UI preview
				</button>
				<button
					type="button"
					className="icon-button header-icon"
					aria-label="Notifications"
					title="Notifications"
					onClick={() => onNavigate("activity")}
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
						<div className="header-popover header-menu">
							<button
								type="button"
								className="popover-item"
								onClick={() => {
									setMenuOpen(false);
									onNavigate("blueprint");
								}}
							>
								Blueprint UI <span>Scope</span>
							</button>
							<button
								type="button"
								className="popover-item"
								onClick={() => {
									setMenuOpen(false);
									onNavigate("settings");
								}}
							>
								Settings <span>Local</span>
							</button>
							<button
								type="button"
								className="popover-item"
								onClick={() => {
									setMenuOpen(false);
									onToast("Jael - Created by OTSI Ltd. · Offline demo build.");
								}}
							>
								About Jael <span>v0.0.1</span>
							</button>
						</div>
					)}
				</div>
				<button
					type="button"
					className="icon-button header-icon header-search"
					aria-label="Search Jael"
					title="Search Jael"
					onClick={onSearch}
				>
					<Search size={17} />
				</button>
			</div>
		</header>
	);
}
