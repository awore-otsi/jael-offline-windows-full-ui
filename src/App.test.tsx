import { invoke, isTauri } from "@tauri-apps/api/core";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App, read } from "./App";
import { jaelPort } from "./services/jaelPort";

vi.mock("@tauri-apps/api/core", () => ({
	invoke: vi.fn(),
	isTauri: vi.fn(() => false),
}));

beforeEach(() => {
	localStorage.clear();
	vi.mocked(isTauri).mockReturnValue(false);
	vi.mocked(invoke).mockReset();
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

test("keeps the diagnostic contract for the native smoke harness", async () => {
	await read("sprint0");
	expect(invoke).toHaveBeenCalledWith("diagnostics_get_summary", {
		request: { scope: "sprint0" },
	});
});

test("uses the local Tauri command and preserves its envelope", async () => {
	vi.mocked(isTauri).mockReturnValue(true);
	const preferences = {
		theme: "light" as const,
		density: "compact" as const,
		reduceMotion: true,
	};
	vi.mocked(invoke).mockResolvedValue({
		success: true,
		data: preferences,
		requestId: "request-1",
		completedAt: "2026-01-01T00:00:00.000Z",
	} as never);

	const result = await jaelPort.savePreferences(preferences);

	expect(invoke).toHaveBeenCalledWith("settings_save", { preferences });
	expect(result.mode).toBe("local");
	expect(result.success).toBe(true);
});

test("lists projects through the local command and keeps task control unavailable", async () => {
	vi.mocked(isTauri).mockReturnValue(true);
	vi.mocked(invoke).mockResolvedValue({
		success: true,
		data: [],
		requestId: "request-list",
		completedAt: "2026-01-01T00:00:00.000Z",
	} as never);
	const list = await jaelPort.listProjects("archived");
	expect(invoke).toHaveBeenCalledWith("projects_list", { status: "archived" });
	expect(list.data).toEqual([]);

	vi.mocked(invoke).mockResolvedValue({
		success: false,
		error: {
			code: "NOT_AVAILABLE_YET",
			category: "capability",
			message: "Background task execution and control are not available yet.",
			retryable: false,
		},
		requestId: "request-control",
		occurredAt: "2026-01-01T00:00:00.000Z",
	} as never);
	await expect(
		jaelPort.controlActivity("stop", "task-1"),
	).rejects.toMatchObject({
		code: "NOT_AVAILABLE_YET",
	});
});

test("does not treat a failed native backend call as a demo success", async () => {
	vi.mocked(isTauri).mockReturnValue(true);
	vi.mocked(invoke).mockResolvedValue({
		success: false,
		error: {
			code: "PROFILE_UNAVAILABLE",
			category: "storage",
			message: "Local application data could not be read or written.",
			retryable: false,
		},
		requestId: "request-2",
		occurredAt: "2026-01-01T00:00:00.000Z",
	} as never);

	await expect(
		jaelPort.savePreferences({
			theme: "dark",
			density: "comfortable",
			reduceMotion: false,
		}),
	).rejects.toMatchObject({ code: "PROFILE_UNAVAILABLE" });
});

test("demo port labels session records and unavailable capabilities honestly", async () => {
	const project = await jaelPort.createProject({
		name: "Local sample",
		description: "Session-only demo",
	});
	const unavailable = jaelPort.unavailable("Model inference");

	expect(project.mode).toBe("demo");
	expect(project.data.demo).toBe(true);
	expect("notice" in project ? project.notice : "").toContain(
		"browser session only",
	);
	expect(unavailable.status).toBe("unavailable");
	expect(unavailable.notice).toContain("local capability backend");
});

test("shows the supplied first-run welcome flow and can skip it", async () => {
	render(<App />);
	expect(
		await screen.findByRole("heading", { name: "Welcome to Jael" }),
	).toBeTruthy();
	fireEvent.click(await screen.findByRole("button", { name: /Skip setup/ }));
	expect(
		await screen.findByRole("heading", { name: "What shall we work on?" }),
	).toBeTruthy();
	expect(
		screen.getByText(/No model request, upload, or external task runs/),
	).toBeTruthy();
});

test("completes onboarding with a session-only demo profile", async () => {
	const view = render(<App />);
	fireEvent.click(await screen.findByRole("button", { name: "Get started" }));
	fireEvent.change(screen.getByLabelText("Display name"), {
		target: { value: "Awore" },
	});
	for (let step = 0; step < 6; step += 1) {
		fireEvent.click(screen.getByRole("button", { name: "Continue" }));
	}
	fireEvent.click(screen.getByRole("button", { name: "Finish setup" }));
	expect(
		await screen.findByRole("heading", {
			name: "What shall we work on, Awore?",
		}),
	).toBeTruthy();
	expect(localStorage.getItem("jael.onboarding-profile.v1")).toBeNull();
	view.unmount();
	render(<App />);
	expect(
		await screen.findByRole("heading", { name: "Welcome to Jael" }),
	).toBeTruthy();
});

test("opens the source-traceable Blueprint UI from navigation", async () => {
	render(<App />);
	fireEvent.click(await screen.findByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Blueprint UI" }));
	expect(
		screen.getByRole("heading", { level: 1, name: "Blueprint UI" }),
	).toBeTruthy();
	expect(screen.getByRole("tab", { name: "Feature register" })).toBeTruthy();
	fireEvent.click(screen.getByRole("tab", { name: "Feature register" }));
	expect(screen.getByText(/source feature records/)).toBeTruthy();
	expect(screen.getByText(/ADD002-MM-001/)).toBeTruthy();
	fireEvent.click(
		screen.getAllByRole("button", { name: /Open UI surface/ })[0],
	);
	expect(
		screen.getByRole("heading", { level: 1, name: "Multimodal tools" }),
	).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Blueprint UI" }));
	fireEvent.click(screen.getByRole("tab", { name: "Source decisions" }));
	expect(screen.getByText("FINDING-A")).toBeTruthy();
	fireEvent.click(screen.getByRole("tab", { name: "Operation catalog" }));
	expect(screen.getByText(/operations in source register/)).toBeTruthy();
	const identityOperation = screen.getAllByRole("button", {
		name: /identity_get/,
	})[0];
	expect(identityOperation).toBeTruthy();
	fireEvent.click(identityOperation);
	expect(screen.getByRole("dialog", { name: "identity_get" })).toBeTruthy();
	expect(screen.getByText(/not wired to a backend/)).toBeTruthy();
	fireEvent.click(
		screen.getByRole("button", { name: "Close operation details" }),
	);
	fireEvent.click(screen.getByRole("tab", { name: "Permission rules" }));
	expect(screen.getAllByText("R11").length).toBeGreaterThan(0);
});

test("creates, renames, archives, and restores a browser demo project", async () => {
	render(<App />);
	fireEvent.click(await screen.findByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "New project" }));
	fireEvent.change(screen.getByLabelText("Project name"), {
		target: { value: "Test project" },
	});
	fireEvent.click(screen.getByRole("button", { name: "Create project" }));
	expect(await screen.findByText("Test project")).toBeTruthy();
	expect(await screen.findByText(/in this browser session only/)).toBeTruthy();

	const prompt = vi.spyOn(window, "prompt").mockReturnValue("Renamed project");
	const projectRow = within(
		screen.getByText("Test project").closest("article") as HTMLElement,
	);
	fireEvent.click(projectRow.getByRole("button", { name: "Rename" }));
	expect(await screen.findByText("Renamed project")).toBeTruthy();
	prompt.mockRestore();

	vi.spyOn(window, "confirm").mockReturnValue(true);
	const renamedRow = within(
		screen.getByText("Renamed project").closest("article") as HTMLElement,
	);
	fireEvent.click(renamedRow.getByRole("button", { name: "Archive" }));
	fireEvent.click(
		await screen.findByRole("button", { name: "Show archived projects (1)" }),
	);
	const archivedRow = within(
		screen.getByText("Renamed project").closest("article") as HTMLElement,
	);
	fireEvent.click(archivedRow.getByRole("button", { name: "Restore" }));
	expect(
		await screen.findByRole("button", { name: "Show active projects" }),
	).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Show active projects" }));
	expect(await screen.findByText("Renamed project")).toBeTruthy();
});

test("opens and navigates the command palette with the keyboard", async () => {
	render(<App />);
	fireEvent.click(await screen.findByRole("button", { name: /Skip setup/ }));
	fireEvent.keyDown(window, { key: "k", ctrlKey: true });
	expect(screen.getByRole("dialog", { name: "Search Jael" })).toBeTruthy();
	const input = screen.getByLabelText("Search screens and actions");
	fireEvent.change(input, { target: { value: "Blueprint UI" } });
	fireEvent.keyDown(input, { key: "ArrowDown" });
	fireEvent.keyDown(input, { key: "Enter" });
	expect(
		screen.getByRole("heading", { level: 1, name: "Blueprint UI" }),
	).toBeTruthy();
});

test("settings navigation opens the truthful provider state", async () => {
	render(<App />);
	fireEvent.click(await screen.findByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Settings" }));
	const settingsNavigation = screen.getByRole("navigation", {
		name: "Settings sections",
	});
	const providersLink = within(settingsNavigation).getByRole("button", {
		name: "Models & providers",
	});
	fireEvent.click(providersLink);
	expect(providersLink.getAttribute("aria-current")).toBe("page");
	expect(
		screen.getByText(
			/No local model, remote provider, or NIKA connection is configured/,
		),
	).toBeTruthy();
});

test("switches to light mode and keeps the publisher identity", async () => {
	render(<App />);
	fireEvent.click(await screen.findByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Settings" }));
	fireEvent.click(screen.getByRole("button", { name: /Light/ }));
	expect(document.documentElement.dataset.theme).toBe("light");
	expect(screen.getByText("Jael - Created by OTSI Ltd.")).toBeTruthy();
});
