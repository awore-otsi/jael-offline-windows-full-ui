import { invoke, isTauri } from "@tauri-apps/api/core";
import type {
	KnowledgePlaceholder,
	LocalActivity,
	LocalPreferences,
	LocalProject,
	OnboardingPreferences,
	WorkspaceSnapshot,
} from "../types";

export type Envelope<T> =
	| {
			success: true;
			data: T;
			requestId: string;
			completedAt: string;
	  }
	| {
			success: false;
			error: {
				code: string;
				category: string;
				message: string;
				retryable: boolean;
			};
			requestId: string;
			occurredAt: string;
	  };

export type PortResult<T> =
	| {
			mode: "local";
			success: true;
			data: T;
			requestId: string;
			completedAt: string;
	  }
	| {
			mode: "demo";
			success: true;
			data: T;
			notice: string;
	  };

export type ActivityInput = Pick<
	LocalActivity,
	"category" | "message" | "status" | "progress" | "durationMs" | "demo"
>;

const now = new Date().toISOString();
const demoKnowledge: KnowledgePlaceholder[] = [
	{
		id: "supported-formats",
		title: "Supported formats",
		description:
			"Format support is a product placeholder; no parser is connected.",
		status: "placeholder",
		demo: true,
	},
	{
		id: "import-boundary",
		title: "Import boundary",
		description:
			"Files are not read, copied, uploaded, or indexed by this placeholder.",
		status: "placeholder",
		demo: true,
	},
	{
		id: "version-history",
		title: "Version history",
		description: "No file versions are stored in the current local backend.",
		status: "placeholder",
		demo: true,
	},
	{
		id: "provenance",
		title: "Provenance",
		description:
			"Resource provenance is illustrative until a local knowledge index exists.",
		status: "placeholder",
		demo: true,
	},
	{
		id: "exclusions",
		title: "Exclusions",
		description: "No excluded files or folders are registered.",
		status: "placeholder",
		demo: true,
	},
	{
		id: "export-rules",
		title: "Export rules",
		description: "Export is not implemented; no files will be created.",
		status: "placeholder",
		demo: true,
	},
];

export const demoWorkspaceSnapshot: WorkspaceSnapshot = {
	workspace: {
		id: "personal",
		name: "Personal workspace",
		createdAt: now,
		updatedAt: now,
	},
	preferences: { theme: "dark", density: "comfortable", reduceMotion: false },
	onboarding: { complete: false, profile: null },
	projects: [
		{
			id: "coastal-access",
			name: "Coastal access",
			description: "Sample planning workspace",
			status: "active",
			demo: true,
			createdAt: now,
			updatedAt: now,
			lastOpenedAt: null,
		},
		{
			id: "field-notes",
			name: "Field notes",
			description: "Illustrative local research notes",
			status: "active",
			demo: true,
			createdAt: now,
			updatedAt: now,
			lastOpenedAt: null,
		},
	],
	activities: [],
	drafts: [],
	knowledge: demoKnowledge,
};

export class JaelPortError extends Error {
	readonly code: string;
	readonly category: string;
	readonly requestId: string;
	readonly retryable: boolean;

	constructor(response: Extract<Envelope<never>, { success: false }>) {
		super(response.error.message);
		this.name = "JaelPortError";
		this.code = response.error.code;
		this.category = response.error.category;
		this.requestId = response.requestId;
		this.retryable = response.error.retryable;
	}
}

function cloneDemoSnapshot() {
	return JSON.parse(JSON.stringify(demoWorkspaceSnapshot)) as WorkspaceSnapshot;
}

function nextId(prefix: string) {
	return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
}

async function command<T>(
	name: string,
	args: Record<string, unknown>,
	demoData: () => T,
	notice: string,
): Promise<PortResult<T>> {
	if (!isTauri()) {
		return { mode: "demo", success: true, data: demoData(), notice };
	}
	const response = await invoke<Envelope<T>>(name, args);
	if (!response.success) throw new JaelPortError(response);
	return { mode: "local", ...response };
}

export const jaelPort = {
	getWorkspace() {
		return command(
			"workspace_get_snapshot",
			{},
			cloneDemoSnapshot,
			"This browser is showing a session-only demo workspace. Open Jael for Windows to use local persistence.",
		);
	},
	listProjects(status?: LocalProject["status"]) {
		return command(
			"projects_list",
			{ status },
			() =>
				cloneDemoSnapshot().projects.filter(
					(project) => status === undefined || project.status === status,
				),
			"Project list is session-only browser demo data.",
		);
	},
	savePreferences(preferences: LocalPreferences) {
		return command(
			"settings_save",
			{ preferences },
			() => preferences,
			"Appearance preferences apply to this demo session only.",
		);
	},
	finishOnboarding(profile: OnboardingPreferences | null) {
		return command(
			"onboarding_complete",
			{ profile },
			() => ({ complete: true, profile }),
			"Onboarding is complete for this demo session only.",
		);
	},
	createProject(input: Pick<LocalProject, "name" | "description">) {
		return command(
			"projects_create",
			input,
			() => {
				const timestamp = new Date().toISOString();
				return {
					id: nextId("demo-project"),
					name: input.name,
					description: input.description,
					status: "active" as const,
					demo: true,
					createdAt: timestamp,
					updatedAt: timestamp,
					lastOpenedAt: null,
				};
			},
			"Project is available in this browser session only; no files are created.",
		);
	},
	openProject(projectId: string, fallbackProject?: LocalProject) {
		return command(
			"projects_open",
			{ projectId },
			() => {
				const project =
					fallbackProject ??
					cloneDemoSnapshot().projects.find((item) => item.id === projectId);
				if (!project) throw new Error("The demo project could not be found.");
				return { ...project, lastOpenedAt: new Date().toISOString() };
			},
			"Project opened in the UI demo; no project files were loaded.",
		);
	},
	renameProject(
		input: Pick<LocalProject, "id" | "name" | "description">,
		fallbackProject?: LocalProject,
	) {
		return command(
			"projects_rename",
			{ projectId: input.id, name: input.name, description: input.description },
			() => {
				const project =
					fallbackProject ??
					cloneDemoSnapshot().projects.find((item) => item.id === input.id);
				if (!project) throw new Error("The demo project could not be found.");
				return {
					...project,
					name: input.name,
					description: input.description,
					updatedAt: new Date().toISOString(),
				};
			},
			"Project changes apply to this browser demo session only.",
		);
	},
	setProjectArchived(
		projectId: string,
		archived: boolean,
		fallbackProject?: LocalProject,
	) {
		return command(
			"projects_set_archived",
			{ projectId, archived },
			() => {
				const project =
					fallbackProject ??
					cloneDemoSnapshot().projects.find((item) => item.id === projectId);
				if (!project) throw new Error("The demo project could not be found.");
				return {
					...project,
					status: archived ? ("archived" as const) : ("active" as const),
					updatedAt: new Date().toISOString(),
				};
			},
			"Project archive state applies to this browser demo session only.",
		);
	},
	saveDraft(text: string) {
		return command(
			"drafts_save",
			{ text },
			() => ({
				id: nextId("demo-draft"),
				text,
				demo: true,
				createdAt: new Date().toISOString(),
			}),
			"Draft is held in this browser session only. No model request was sent.",
		);
	},
	recordActivity(input: ActivityInput) {
		return command(
			"activities_record",
			{
				category: input.category,
				message: input.message,
				status: input.status,
				progress: input.progress,
				durationMs: input.durationMs,
				demo: input.demo,
			},
			() => ({
				id: nextId("demo-activity"),
				...input,
				createdAt: new Date().toISOString(),
			}),
			"Activity is held in this browser session only.",
		);
	},
	async controlActivity(action: "stop" | "retry", activityId: string) {
		if (!isTauri()) {
			return {
				mode: "demo" as const,
				status: "unavailable" as const,
				data: null,
				notice: `Task ${action} is unavailable in the browser demo.`,
			};
		}
		return command<null>(
			"activities_control",
			{ action, activityId },
			() => null,
			"",
		);
	},
	unavailable(capability: string) {
		return {
			mode: "demo" as const,
			status: "unavailable" as const,
			data: null,
			notice: `${capability} is unavailable until its local capability backend is implemented.`,
		};
	},
};
