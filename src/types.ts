export type AppScreen =
	| "home"
	| "conversations"
	| "research"
	| "design"
	| "app-studio"
	| "development"
	| "projects"
	| "agents"
	| "knowledge"
	| "models"
	| "multimodal"
	| "specialist"
	| "context"
	| "activity"
	| "blueprint"
	| "settings";

export type Theme = "dark" | "light";
export type Density = "comfortable" | "compact";
export type OnboardingPreferences = {
	displayName: string;
	personalGreeting: boolean;
	selectedGoals: string[];
	experience: "Exploring" | "Focused projects" | "Building with code";
};
export type ModalKind = "project" | "context" | "tools" | null;

export type LocalPreferences = {
	theme: Theme;
	density: Density;
	reduceMotion: boolean;
};

export type WorkspaceRecord = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
};

export type LocalProject = {
	id: string;
	name: string;
	description: string;
	status: "active" | "archived";
	demo: boolean;
	createdAt: string;
	updatedAt: string;
	lastOpenedAt: string | null;
};

export type DemoConversation = {
	id: string;
	text: string;
	demo: boolean;
	createdAt: string;
};

export type LocalActivity = {
	id: string;
	category: string;
	message: string;
	status:
		| "complete"
		| "queued"
		| "running"
		| "stopped"
		| "failed"
		| "unavailable";
	progress: number | null;
	durationMs: number | null;
	demo: boolean;
	createdAt: string;
};

export type KnowledgePlaceholder = {
	id: string;
	title: string;
	description: string;
	status: string;
	demo: boolean;
};

export type WorkspaceSnapshot = {
	workspace: WorkspaceRecord;
	preferences: LocalPreferences;
	onboarding: {
		complete: boolean;
		profile: OnboardingPreferences | null;
	};
	projects: LocalProject[];
	activities: LocalActivity[];
	drafts: DemoConversation[];
	knowledge: KnowledgePlaceholder[];
};

export type ScreenDefinition = {
	id: AppScreen;
	label: string;
	title: string;
	description: string;
	source: string;
	status: "UI preview" | "Demo only" | "Unavailable";
};

export const screenDefinitions: ScreenDefinition[] = [
	{
		id: "home",
		label: "Home",
		title: "Home",
		description: "A local-first overview of your workspace.",
		source: "P3.4 · 7.1",
		status: "UI preview",
	},
	{
		id: "conversations",
		label: "Conversations",
		title: "Intelligence workspace",
		description:
			"Conversation UI, context controls, and honest offline states.",
		source: "P3.4 · 7.3",
		status: "Demo only",
	},
	{
		id: "research",
		label: "Research",
		title: "Research workspace",
		description:
			"Plan a research run, inspect sample findings, and preserve their provenance.",
		source: "P3.4 · 7.9",
		status: "Demo only",
	},
	{
		id: "design",
		label: "Design Studio",
		title: "Design Studio",
		description:
			"Explore a local design canvas, layers, variants, and handoff controls.",
		source: "P3.4 · 7.10",
		status: "Demo only",
	},
	{
		id: "app-studio",
		label: "App Studio",
		title: "App Studio",
		description:
			"Review an application brief, source structure, and simulated build states.",
		source: "P3.4 · 7.11",
		status: "Demo only",
	},
	{
		id: "development",
		label: "Development",
		title: "Development",
		description:
			"Inspect a sample project tree, changes, and non-executing task states.",
		source: "P3.4 · 7.12",
		status: "Demo only",
	},
	{
		id: "projects",
		label: "Projects",
		title: "Projects",
		description: "Organize local projects and linked resources.",
		source: "P3.4 · 7.2",
		status: "Demo only",
	},
	{
		id: "agents",
		label: "Agents & tasks",
		title: "Agents & tasks",
		description:
			"Review approval, queue, progress, stop, and retry UX without executing tasks.",
		source: "P3.4 · 7.15",
		status: "Demo only",
	},
	{
		id: "knowledge",
		label: "Knowledge & files",
		title: "Knowledge & files",
		description:
			"Inspect supported formats, file provenance, and local-only import boundaries.",
		source: "P3.4 · 7.8",
		status: "Demo only",
	},
	{
		id: "models",
		label: "Models & providers",
		title: "Models & providers",
		description:
			"Review provider setup and capability states without collecting credentials.",
		source: "P3.4 · 7.6",
		status: "Unavailable",
	},
	{
		id: "multimodal",
		label: "Multimodal tools",
		title: "Multimodal tools",
		description: "Browse image, video, audio, and document workflow surfaces.",
		source: "ADD002 · AC01–AC14",
		status: "Demo only",
	},
	{
		id: "specialist",
		label: "Specialist workflows",
		title: "Specialist workflows",
		description:
			"Preview website, analysis, diagram, 3D, code, translation, and automation surfaces.",
		source: "ADD002 · AC19",
		status: "Demo only",
	},
	{
		id: "context",
		label: "Context & handoffs",
		title: "Context & handoffs",
		description:
			"Follow selected sample context across Research, Design, App Studio, and Development.",
		source: "P3.4 · 7.4",
		status: "Demo only",
	},
	{
		id: "activity",
		label: "Activity",
		title: "Activity",
		description: "Review local activity and task lifecycle states.",
		source: "P3.4 · 7.16",
		status: "Demo only",
	},
	{
		id: "blueprint",
		label: "Blueprint UI",
		title: "Blueprint UI",
		description:
			"A traceable view of the supplied screens, operation catalog, permissions, and acceptance scenarios.",
		source: "P3.4 · 7.1–7.20",
		status: "UI preview",
	},
	{
		id: "settings",
		label: "Settings",
		title: "Settings",
		description:
			"Manage local appearance preferences and inspect the app identity.",
		source: "P3.4 · 7.17",
		status: "UI preview",
	},
];
