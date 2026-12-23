import {
	ArrowRight,
	Check,
	ChevronRight,
	FileText,
	LayoutGrid,
	Search,
	Settings,
	ShieldCheck,
	X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { AppScreen, SidebarPanel, Theme } from "../types";

type Props = {
	kind: SidebarPanel;
	activeScreen: AppScreen;
	profileName: string;
	theme: Theme;
	onClose: () => void;
	onNavigate: (screen: AppScreen) => void;
	onStartOnboarding: () => void;
	onToast: (message: string) => void;
};

type WorkspaceLink = { label: string; screen: AppScreen };
type WorkspaceSection = { label: string; items: WorkspaceLink[] };

const workspaceSections: WorkspaceSection[] = [
	{
		label: "Start",
		items: [
			{ label: "Home", screen: "home" },
			{ label: "Projects", screen: "projects" },
			{ label: "Intelligence", screen: "conversations" },
		],
	},
	{
		label: "Explore",
		items: [
			{ label: "Research", screen: "research" },
			{ label: "Browser", screen: "research" },
		],
	},
	{
		label: "Create",
		items: [
			{ label: "Design Studio", screen: "design" },
			{ label: "Image", screen: "multimodal" },
			{ label: "Video", screen: "multimodal" },
			{ label: "Audio", screen: "multimodal" },
			{ label: "3D", screen: "multimodal" },
			{ label: "Presentation", screen: "specialist" },
			{ label: "Diagram", screen: "specialist" },
		],
	},
	{
		label: "Write and analyse",
		items: [
			{ label: "Documents", screen: "knowledge" },
			{ label: "Translation", screen: "specialist" },
			{ label: "Data", screen: "specialist" },
			{ label: "Spreadsheet", screen: "specialist" },
		],
	},
	{
		label: "Build",
		items: [
			{ label: "App Studio", screen: "app-studio" },
			{ label: "Website", screen: "specialist" },
			{ label: "Development", screen: "development" },
			{ label: "Code", screen: "development" },
			{ label: "Coding agent", screen: "agents" },
			{ label: "Preview", screen: "app-studio" },
			{ label: "Deployment", screen: "blueprint" },
		],
	},
	{
		label: "Automate",
		items: [
			{ label: "Agents & Tasks", screen: "agents" },
			{ label: "Runs", screen: "agents" },
			{ label: "Automation", screen: "specialist" },
			{ label: "Approvals", screen: "agents" },
			{ label: "Activity", screen: "activity" },
			{ label: "Notifications", screen: "activity" },
		],
	},
	{
		label: "Manage",
		items: [
			{ label: "Files", screen: "knowledge" },
			{ label: "Knowledge", screen: "knowledge" },
			{ label: "Memory", screen: "context" },
			{ label: "Models", screen: "models" },
			{ label: "Gateway", screen: "models" },
			{ label: "Settings", screen: "settings" },
			{ label: "Setup", screen: "settings" },
			{ label: "Voice", screen: "multimodal" },
			{ label: "Computer use", screen: "specialist" },
			{ label: "Skills", screen: "specialist" },
			{ label: "Connections", screen: "models" },
			{ label: "Evaluation", screen: "blueprint" },
			{ label: "Sharing", screen: "projects" },
			{ label: "Recovery", screen: "settings" },
			{ label: "Operations", screen: "settings" },
		],
	},
];

const settingsLinks: {
	label: string;
	detail: string;
	screen?: AppScreen;
	action?: "onboarding";
}[] = [
	{
		label: "Profile & greeting",
		detail: "Personalise Jael",
		screen: "settings",
	},
	{ label: "Onboarding", detail: "Personalise Jael", action: "onboarding" },
	{ label: "Home shortcuts", detail: "Customise", screen: "home" },
	{
		label: "Tools & integrations",
		detail: "Tools and connections",
		screen: "models",
	},
	{ label: "Settings", detail: "Application preferences", screen: "settings" },
	{ label: "Models", detail: "Models & integrations", screen: "models" },
	{ label: "Memory", detail: "Project context", screen: "context" },
	{ label: "Connections", detail: "Data sources", screen: "models" },
	{ label: "Recovery", detail: "Local backups", screen: "settings" },
	{ label: "Operations", detail: "Execution environment", screen: "settings" },
	{ label: "Skills", detail: "Extension library", screen: "specialist" },
	{ label: "Setup", detail: "Welcome to Jael", action: "onboarding" },
	{ label: "Developer handoff", detail: "UI guide", screen: "blueprint" },
	{
		label: "Explore all capabilities",
		detail: "Workspace guide",
		screen: "blueprint",
	},
	{
		label: "Example workflows",
		detail: "Browse workflows",
		screen: "specialist",
	},
	{ label: "About this preview", detail: "Local data", screen: "settings" },
];

function PanelHeader({
	title,
	onClose,
}: {
	title: string;
	onClose: () => void;
}) {
	return (
		<header className="navigation-panel-header">
			<h2>{title}</h2>
			<button
				type="button"
				className="icon-button"
				aria-label="Close menu"
				onClick={onClose}
			>
				<X size={16} />
			</button>
		</header>
	);
}

function WorkspaceCatalog({
	activeScreen,
	onNavigate,
}: Pick<Props, "activeScreen" | "onNavigate">) {
	const [query, setQuery] = useState("");
	const filteredSections = useMemo(() => {
		const normalizedQuery = query.trim().toLocaleLowerCase();
		return workspaceSections
			.map((section) => ({
				...section,
				items: section.items.filter((item) =>
					item.label.toLocaleLowerCase().includes(normalizedQuery),
				),
			}))
			.filter((section) => section.items.length > 0);
	}, [query]);

	return (
		<>
			<label className="navigation-panel-search">
				<Search size={16} aria-hidden="true" />
				<span className="sr-only">Find a workspace</span>
				<input
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder="Find a workspace"
				/>
			</label>
			<div className="workspace-catalog-list">
				{filteredSections.length ? (
					filteredSections.map((section) => (
						<section className="workspace-catalog-section" key={section.label}>
							<h3>{section.label}</h3>
							{section.items.map((item) => (
								<button
									className={`navigation-panel-item${activeScreen === item.screen ? " is-current" : ""}`}
									key={`${section.label}-${item.label}`}
									type="button"
									aria-current={
										activeScreen === item.screen ? "page" : undefined
									}
									onClick={() => onNavigate(item.screen)}
								>
									<LayoutGrid size={15} aria-hidden="true" />
									<span>{item.label}</span>
									{activeScreen === item.screen && (
										<Check size={14} aria-hidden="true" />
									)}
								</button>
							))}
						</section>
					))
				) : (
					<p className="navigation-panel-empty">
						No workspaces match that search.
					</p>
				)}
			</div>
		</>
	);
}

export function NavigationPanel({
	kind,
	activeScreen,
	profileName,
	theme,
	onClose,
	onNavigate,
	onStartOnboarding,
	onToast,
}: Props) {
	const title =
		kind === "profile"
			? profileName || "Local profile"
			: kind === "workspaces"
				? "Workspaces"
				: kind === "settings"
					? "Settings"
					: kind === "library"
						? "Library"
						: kind === "notifications"
							? "Notifications"
							: "Activity";

	return (
		<section
			className={`navigation-panel navigation-panel-${kind}`}
			data-nav-panel
			id={`navigation-panel-${kind}`}
			role="dialog"
			aria-label={title}
		>
			<PanelHeader title={title} onClose={onClose} />
			{kind === "workspaces" && (
				<WorkspaceCatalog activeScreen={activeScreen} onNavigate={onNavigate} />
			)}
			{kind === "library" && (
				<div className="navigation-panel-body">
					<button
						className="navigation-panel-feature"
						type="button"
						onClick={() => onNavigate("knowledge")}
					>
						<span>Knowledge &amp; files</span>
						<ChevronRight size={16} />
					</button>
					<p className="navigation-panel-description">
						Sample outputs from active sessions
					</p>
					<label className="library-search">
						<Search size={15} aria-hidden="true" />
						<span className="sr-only">Search library</span>
						<input placeholder="Search outputs and projects" />
					</label>
					<label className="sr-only" htmlFor="library-output-type">
						Output type
					</label>
					<select
						id="library-output-type"
						className="library-filter"
						defaultValue="all"
					>
						<option value="all">All outputs</option>
					</select>
					<div className="navigation-panel-empty-state">
						<FileText size={20} aria-hidden="true" />
						<strong>Your library is empty</strong>
						<p>Start with a creative brief to explore the sample outputs.</p>
						<button
							type="button"
							className="button-secondary"
							onClick={() => onNavigate("specialist")}
						>
							Explore workflows
						</button>
					</div>
				</div>
			)}
			{kind === "activity" && (
				<div className="navigation-panel-body">
					<button
						className="navigation-panel-feature"
						type="button"
						onClick={() => onNavigate("agents")}
					>
						<span>Agents &amp; tasks</span>
						<ChevronRight size={16} />
					</button>
					<button
						className="navigation-panel-status"
						type="button"
						onClick={() => onNavigate("agents")}
					>
						<span>
							<strong>Status preview</strong>
							<small>Explore</small>
						</span>
						<ChevronRight size={15} />
					</button>
					<p className="navigation-panel-description">No tasks running.</p>
					<div className="navigation-panel-links">
						<button type="button" onClick={() => onNavigate("agents")}>
							<span>
								Example task run<small>Demo</small>
							</span>
							<ArrowRight size={13} />
						</button>
						<button type="button" onClick={() => onNavigate("activity")}>
							<span>
								Activity history<small>Demo</small>
							</span>
							<ArrowRight size={13} />
						</button>
						<button type="button" onClick={() => onNavigate("agents")}>
							<span>
								Review approvals<small>Demo</small>
							</span>
							<ArrowRight size={13} />
						</button>
					</div>
				</div>
			)}
			{kind === "notifications" && (
				<div className="navigation-panel-body notification-panel-body">
					<p>You are all caught up.</p>
					<button
						type="button"
						className="navigation-panel-feature"
						onClick={() => onNavigate("activity")}
					>
						<span>View activity</span>
						<ChevronRight size={15} aria-hidden="true" />
					</button>
					<button
						type="button"
						className="navigation-panel-item"
						onClick={() => onNavigate("activity")}
					>
						<span>
							Sample notifications<small>Demo</small>
						</span>
						<ArrowRight size={13} aria-hidden="true" />
					</button>
					<button
						type="button"
						className="button-secondary notification-clear"
						onClick={() => onToast("There are no notifications to clear.")}
					>
						Clear notifications
					</button>
				</div>
			)}
			{kind === "settings" && (
				<div className="navigation-panel-body navigation-settings-list">
					<button
						type="button"
						className="navigation-panel-item"
						onClick={() => onNavigate("settings")}
					>
						<Settings size={15} aria-hidden="true" />
						<span>
							Appearance<small>{theme === "dark" ? "Dark" : "Light"}</small>
						</span>
						<ArrowRight size={13} />
					</button>
					{settingsLinks.map((item) => (
						<button
							className="navigation-panel-item"
							key={item.label}
							type="button"
							onClick={() =>
								item.action === "onboarding"
									? onStartOnboarding()
									: item.screen && onNavigate(item.screen)
							}
						>
							<Settings size={15} aria-hidden="true" />
							<span>
								{item.label}
								<small>{item.detail}</small>
							</span>
							<ArrowRight size={13} />
						</button>
					))}
				</div>
			)}
			{kind === "profile" && (
				<div className="navigation-panel-body navigation-settings-list">
					<button
						type="button"
						className="navigation-panel-item"
						onClick={() => onNavigate("settings")}
					>
						<Settings size={15} aria-hidden="true" />
						<span>
							Edit display name<small>Local profile</small>
						</span>
						<ChevronRight size={15} />
					</button>
					<button
						type="button"
						className="navigation-panel-item"
						onClick={() => onNavigate("settings")}
					>
						<ShieldCheck size={15} aria-hidden="true" />
						<span>
							Personal greeting<small>Preferences</small>
						</span>
						<ChevronRight size={15} />
					</button>
					<button
						type="button"
						className="navigation-panel-item"
						onClick={() => onNavigate("conversations")}
					>
						<FileText size={15} aria-hidden="true" />
						<span>Archived sessions</span>
						<ChevronRight size={15} />
					</button>
					<button
						type="button"
						className="navigation-panel-item"
						onClick={() => onNavigate("settings")}
					>
						<Settings size={15} aria-hidden="true" />
						<span>Preferences</span>
						<ChevronRight size={15} />
					</button>
				</div>
			)}
		</section>
	);
}
