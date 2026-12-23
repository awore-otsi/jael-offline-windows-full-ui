import { invoke } from "@tauri-apps/api/core";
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

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

test("keeps the diagnostic contract for the native smoke harness", async () => {
	await read("sprint0");
	expect(invoke).toHaveBeenCalledWith("diagnostics_get_summary", {
		request: { scope: "sprint0" },
	});
});

test("demo port labels previews and unavailable capabilities honestly", () => {
	const project = jaelPort.createProject({
		name: "Local sample",
		description: "Session-only demo",
	});
	const unavailable = jaelPort.unavailable("Model inference");

	expect(project.mode).toBe("demo");
	expect(project.status).toBe("preview");
	expect(project.data.status).toBe("Demo");
	expect(unavailable.status).toBe("unavailable");
	expect(unavailable.notice).toContain("no-backend build");
});

test("shows the supplied first-run welcome flow and can skip it", () => {
	render(<App />);
	expect(screen.getByRole("heading", { name: "Welcome to Jael" })).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	expect(
		screen.getByRole("heading", { name: "What shall we work on?" }),
	).toBeTruthy();
	expect(
		screen.getByRole("navigation", { name: "Start a workflow" }),
	).toBeTruthy();
	expect(screen.getByRole("button", { name: "Workspaces" })).toBeTruthy();
});

test("opens a fresh chat from the New session action", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "New session" }));

	expect(
		screen.getByRole("heading", { name: "What shall we work on?" }),
	).toBeTruthy();
	expect(screen.getByRole("textbox", { name: "Message Jael" })).toBeTruthy();
	expect(
		screen.queryByRole("heading", { name: "Intelligence workspace" }),
	).toBeNull();
});

test("completes onboarding with local profile and workflow preferences", () => {
	const view = render(<App />);
	fireEvent.click(screen.getByRole("button", { name: "Get started" }));
	fireEvent.change(screen.getByLabelText("Display name"), {
		target: { value: "Awore" },
	});
	for (let step = 0; step < 6; step += 1) {
		fireEvent.click(screen.getByRole("button", { name: "Continue" }));
	}
	fireEvent.click(screen.getByRole("button", { name: "Finish setup" }));
	expect(
		screen.getByRole("heading", { name: "What shall we work on, Awore?" }),
	).toBeTruthy();
	const saved = JSON.parse(
		localStorage.getItem("jael.onboarding-profile.v1") ?? "{}",
	);
	expect(saved.personalGreeting).toBe(true);
	expect(saved.selectedGoals).toEqual(["Research", "Design"]);
	expect(saved.experience).toBe("Exploring");
	view.unmount();
	render(<App />);
	expect(
		screen.getByRole("heading", { name: "What shall we work on, Awore?" }),
	).toBeTruthy();
	expect(screen.queryByRole("button", { name: "Get started" })).toBeNull();
});

test("opens the source-traceable Blueprint UI from navigation", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "More options" }));
	fireEvent.click(screen.getByRole("button", { name: /All capabilities/ }));
	expect(
		screen.getByRole("heading", { level: 1, name: /Blueprint UI/ }),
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
	fireEvent.click(screen.getByRole("button", { name: "More options" }));
	fireEvent.click(screen.getByRole("button", { name: /All capabilities/ }));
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

test("creates a local-only project and opens it in the list", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "New project" }));
	fireEvent.change(screen.getByLabelText("Project name"), {
		target: { value: "Test project" },
	});
	fireEvent.click(screen.getByRole("button", { name: "Create project" }));
	expect(screen.getByText("Test project")).toBeTruthy();
	expect(screen.getByText(/in this session only/)).toBeTruthy();
});

test("opens and navigates the command palette with the keyboard", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.keyDown(window, { key: "k", ctrlKey: true });
	expect(screen.getByRole("dialog", { name: "Search Jael" })).toBeTruthy();
	const input = screen.getByLabelText("Search screens and actions");
	fireEvent.change(input, { target: { value: "Blueprint UI" } });
	fireEvent.keyDown(input, { key: "ArrowDown" });
	fireEvent.keyDown(input, { key: "Enter" });
	expect(
		screen.getByRole("heading", { level: 1, name: /Blueprint UI/ }),
	).toBeTruthy();
});

test("settings navigation opens the truthful provider state", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Settings" }));
	const settingsMenu = screen.getByRole("dialog", { name: "Settings" });
	fireEvent.click(
		within(settingsMenu).getByRole("button", {
			name: /Application preferences/,
		}),
	);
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

test("opens Agents & tasks from Activity", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Activity" }));
	const activityMenu = screen.getByRole("dialog", { name: "Activity" });
	fireEvent.click(
		within(activityMenu).getByRole("button", { name: /Agents & tasks/ }),
	);
	expect(
		screen.getByRole("heading", { level: 1, name: "Agents & tasks" }),
	).toBeTruthy();
});

test("opens Library, searches the workspace catalog, and opens the profile menu", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Library" }));
	const libraryMenu = screen.getByRole("dialog", { name: "Library" });
	fireEvent.click(
		within(libraryMenu).getByRole("button", { name: /Knowledge & files/ }),
	);
	expect(
		screen.getByRole("heading", { level: 1, name: "Knowledge & files" }),
	).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Workspaces" }));
	const workspaceMenu = screen.getByRole("dialog", { name: "Workspaces" });
	fireEvent.change(within(workspaceMenu).getByLabelText("Find a workspace"), {
		target: { value: "Development" },
	});
	fireEvent.click(
		within(workspaceMenu).getByRole("button", { name: "Development" }),
	);
	expect(
		screen.getByRole("heading", { level: 1, name: "Development" }),
	).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: /Local profile/ }));
	expect(screen.getByRole("dialog", { name: "Local profile" })).toBeTruthy();
});

test("opens the source notification panel and clear action", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
	const notifications = screen.getByRole("dialog", { name: "Notifications" });
	expect(
		within(notifications).getByText("You are all caught up."),
	).toBeTruthy();
	fireEvent.click(
		within(notifications).getByRole("button", { name: "Clear notifications" }),
	);
	expect(screen.getByRole("status").textContent).toContain(
		"There are no notifications to clear.",
	);
});

test("matches the workspace switcher and workspace menu routes", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Personal workspace" }));
	const switcher = screen.getByRole("dialog", { name: "Switch workspace" });
	expect(
		within(switcher).getByRole("button", {
			name: /Personal workspace Current/,
		}),
	).toBeTruthy();
	fireEvent.click(
		within(switcher).getByRole("button", { name: "All projects" }),
	);
	expect(
		screen.getByRole("heading", { level: 1, name: "Projects" }),
	).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "More options" }));
	const workspaceMenu = screen.getByRole("dialog", { name: "Workspace menu" });
	fireEvent.click(
		within(workspaceMenu).getByRole("button", { name: /All capabilities/ }),
	);
	expect(
		screen.getByRole("heading", { level: 1, name: /Blueprint UI/ }),
	).toBeTruthy();
});

test("opens workflow drafts from the home More menu", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "More" }));
	const moreActions = screen.getByRole("dialog", { name: "More actions" });
	fireEvent.click(
		within(moreActions).getByRole("button", { name: /Write a document/ }),
	);
	expect(
		screen.getByRole("heading", { level: 1, name: "Knowledge & files" }),
	).toBeTruthy();
});

test("opens appearance preferences and keeps the publisher identity", () => {
	render(<App />);
	fireEvent.click(screen.getByRole("button", { name: /Skip setup/ }));
	fireEvent.click(screen.getByRole("button", { name: "Settings" }));
	const settingsMenu = screen.getByRole("dialog", { name: "Settings" });
	fireEvent.click(
		within(settingsMenu).getByRole("button", { name: /Appearance/ }),
	);
	fireEvent.click(screen.getByRole("button", { name: /Light/ }));
	expect(document.documentElement.dataset.theme).toBe("light");
	expect(screen.getByText("Jael - Created by OTSI Ltd.")).toBeTruthy();
});
