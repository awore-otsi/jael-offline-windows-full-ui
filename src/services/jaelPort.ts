import type { DemoConversation, LocalActivity, LocalProject } from "../types";

export type DemoPreview<T> = {
	mode: "demo";
	status: "preview";
	data: T;
	notice: string;
};

export type DemoUnavailable = {
	mode: "demo";
	status: "unavailable";
	data: null;
	notice: string;
};

export type JaelPort = {
	createProject: (
		input: Pick<LocalProject, "name" | "description">,
	) => DemoPreview<LocalProject>;
	deleteProject: (project: LocalProject) => DemoPreview<LocalProject>;
	saveConversationDraft: (text: string) => DemoPreview<DemoConversation>;
	recordActivity: (message: string) => LocalActivity;
	unavailable: (capability: string) => DemoUnavailable;
};

let sequence = 0;

function nextId(kind: string) {
	sequence += 1;
	return `${kind}-${sequence}`;
}

export const jaelPort: JaelPort = {
	createProject(input) {
		return {
			mode: "demo",
			status: "preview",
			data: {
				id: nextId("project"),
				name: input.name,
				description: input.description,
				updatedAt: "Just now",
				status: "Demo",
			},
			notice: "Local demo project created in this session only.",
		};
	},
	deleteProject(project) {
		return {
			mode: "demo",
			status: "preview",
			data: project,
			notice: "Demo project removed from this session.",
		};
	},
	saveConversationDraft(text) {
		return {
			mode: "demo",
			status: "preview",
			data: { id: nextId("draft"), text },
			notice: "Saved as a local demo draft. No model request was sent.",
		};
	},
	recordActivity(message) {
		return { id: nextId("activity"), message };
	},
	unavailable(capability) {
		return {
			mode: "demo",
			status: "unavailable",
			data: null,
			notice: `${capability} is unavailable in this no-backend build.`,
		};
	},
};
