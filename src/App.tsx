import { invoke } from "@tauri-apps/api/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandPalette } from "./components/CommandPalette";
import { Header } from "./components/Header";
import { Modal } from "./components/Modal";
import { Sidebar } from "./components/Sidebar";
import { BlueprintScreen } from "./screens/BlueprintScreen";
import { FeatureScreen } from "./screens/FeatureScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { OnboardingDialog } from "./screens/OnboardingDialog";
import { SettingsScreen } from "./screens/SettingsScreen";
import type { Envelope } from "./services/jaelPort";
import { demoWorkspaceSnapshot, jaelPort } from "./services/jaelPort";
import type {
	AppScreen,
	Density,
	LocalActivity,
	LocalPreferences,
	LocalProject,
	ModalKind,
	OnboardingPreferences,
	Theme,
	WorkspaceSnapshot,
} from "./types";

export type Result = Envelope<{ launches: number }>;
export const read = (scope: string) =>
	invoke<Result>("diagnostics_get_summary", { request: { scope } });

type BackendMode = "local" | "demo" | "unavailable";
const DEFAULT_PREFERENCES: LocalPreferences = {
	theme: "dark",
	density: "comfortable",
	reduceMotion: false,
};

function errorMessage(error: unknown) {
	return error instanceof Error ? error.message : "Local operation failed.";
}

export function App() {
	const [screen, setScreen] = useState<AppScreen>("home");
	const [collapsed, setCollapsed] = useState(false);
	const [paletteOpen, setPaletteOpen] = useState(false);
	const [modal, setModal] = useState<ModalKind>(null);
	const [theme, setTheme] = useState<Theme>(DEFAULT_PREFERENCES.theme);
	const [density, setDensity] = useState<Density>(DEFAULT_PREFERENCES.density);
	const [reduceMotion, setReduceMotion] = useState(
		DEFAULT_PREFERENCES.reduceMotion,
	);
	const [onboardingOpen, setOnboardingOpen] = useState(false);
	const [onboardingProfile, setOnboardingProfile] =
		useState<OnboardingPreferences | null>(null);
	const [projects, setProjects] = useState<LocalProject[]>(
		demoWorkspaceSnapshot.projects,
	);
	const [conversations, setConversations] = useState(
		demoWorkspaceSnapshot.drafts,
	);
	const [activity, setActivity] = useState<LocalActivity[]>([]);
	const [knowledge, setKnowledge] = useState(demoWorkspaceSnapshot.knowledge);
	const [workspaceName, setWorkspaceName] = useState(
		demoWorkspaceSnapshot.workspace.name,
	);
	const [backendMode, setBackendMode] = useState<BackendMode>("demo");
	const [hydrated, setHydrated] = useState(false);
	const [toast, setToast] = useState("");
	const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const showToast = useCallback((message: string) => {
		setToast(message);
		if (toastTimer.current) window.clearTimeout(toastTimer.current);
		toastTimer.current = window.setTimeout(() => setToast(""), 3600);
	}, []);

	const applySnapshot = useCallback((snapshot: WorkspaceSnapshot) => {
		setTheme(snapshot.preferences.theme);
		setDensity(snapshot.preferences.density);
		setReduceMotion(snapshot.preferences.reduceMotion);
		setOnboardingOpen(!snapshot.onboarding.complete);
		setOnboardingProfile(snapshot.onboarding.profile);
		setProjects(snapshot.projects);
		setConversations(snapshot.drafts);
		setActivity(snapshot.activities);
		setKnowledge(snapshot.knowledge);
		setWorkspaceName(snapshot.workspace.name);
	}, []);

	useEffect(() => {
		let mounted = true;
		void jaelPort
			.getWorkspace()
			.then((result) => {
				if (!mounted) return;
				applySnapshot(result.data);
				setBackendMode(result.mode);
				setHydrated(true);
			})
			.catch((error: unknown) => {
				if (!mounted) return;
				setProjects([]);
				setConversations([]);
				setActivity([]);
				setKnowledge([]);
				setOnboardingOpen(false);
				setBackendMode("unavailable");
				setHydrated(true);
				showToast(
					`Local workspace could not be opened: ${errorMessage(error)}`,
				);
			});
		return () => {
			mounted = false;
		};
	}, [applySnapshot, showToast]);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		document.documentElement.dataset.density = density;
		document.documentElement.dataset.reduceMotion = reduceMotion
			? "true"
			: "false";
		if (!hydrated || backendMode !== "local") return;
		void jaelPort
			.savePreferences({ theme, density, reduceMotion })
			.catch((error: unknown) =>
				showToast(`Preferences could not be saved: ${errorMessage(error)}`),
			);
	}, [theme, density, reduceMotion, hydrated, backendMode, showToast]);

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setPaletteOpen(true);
			}
			if (event.key === "Escape") {
				setPaletteOpen(false);
				setModal(null);
			}
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	const logActivity = useCallback(
		async (message: string, category: ActivityInputCategory = "workspace") => {
			try {
				const result = await jaelPort.recordActivity({
					category,
					message,
					status: "complete",
					progress: 100,
					durationMs: null,
					demo: backendMode !== "local",
				});
				setActivity((current) => [result.data, ...current].slice(0, 200));
			} catch (error) {
				showToast(`Activity could not be saved: ${errorMessage(error)}`);
			}
		},
		[backendMode, showToast],
	);

	async function addProject(name: string, description: string) {
		try {
			const result = await jaelPort.createProject({ name, description });
			setProjects((current) => [result.data, ...current]);
			void logActivity("Created a project", "project");
			setScreen("projects");
			showToast(
				result.mode === "demo"
					? result.notice
					: "Project saved to this device. No project files were generated.",
			);
		} catch (error) {
			showToast(`Project could not be created: ${errorMessage(error)}`);
		}
	}

	async function archiveProject(id: string, archived: boolean) {
		const project = projects.find((item) => item.id === id);
		if (!project) return;
		if (
			archived &&
			!window.confirm(
				`Archive “${project.name}”? The project record will be retained and can be restored later.`,
			)
		)
			return;
		try {
			const result = await jaelPort.setProjectArchived(id, archived, project);
			setProjects((current) =>
				current.map((item) => (item.id === id ? result.data : item)),
			);
			void logActivity(
				archived ? "Archived a project" : "Restored a project",
				"project",
			);
			showToast(
				result.mode === "demo"
					? result.notice
					: archived
						? "Project archived locally; its data was retained."
						: "Project restored locally.",
			);
		} catch (error) {
			showToast(`Project could not be updated: ${errorMessage(error)}`);
		}
	}

	async function renameProject(id: string) {
		const project = projects.find((item) => item.id === id);
		if (!project) return;
		const name = window.prompt("Project name", project.name)?.trim();
		if (!name || name === project.name) return;
		try {
			const result = await jaelPort.renameProject(
				{ id, name, description: project.description },
				project,
			);
			setProjects((current) =>
				current.map((item) => (item.id === id ? result.data : item)),
			);
			void logActivity("Renamed a project", "project");
			showToast(
				result.mode === "demo" ? result.notice : "Project name saved locally.",
			);
		} catch (error) {
			showToast(`Project could not be renamed: ${errorMessage(error)}`);
		}
	}

	async function openProject(id: string) {
		const project = projects.find((item) => item.id === id);
		if (!project) return;
		try {
			const result = await jaelPort.openProject(id, project);
			setProjects((current) =>
				current.map((item) => (item.id === id ? result.data : item)),
			);
			void logActivity("Opened a project", "project");
			setScreen("app-studio");
			showToast(
				result.mode === "demo"
					? result.notice
					: `Opened ${result.data.name}. No project files or code were executed.`,
			);
		} catch (error) {
			showToast(`Project could not be opened: ${errorMessage(error)}`);
		}
	}

	async function sendMessage(message: string) {
		try {
			const result = await jaelPort.saveDraft(message);
			setConversations((current) => [result.data, ...current]);
			void logActivity("Saved a local conversation draft", "conversation");
			setScreen("conversations");
			showToast(
				result.mode === "demo"
					? result.notice
					: "Draft saved locally. No model request was sent.",
			);
		} catch (error) {
			showToast(`Draft could not be saved: ${errorMessage(error)}`);
		}
	}

	async function finishOnboarding(preferences: OnboardingPreferences | null) {
		try {
			const result = await jaelPort.finishOnboarding(preferences);
			setOnboardingProfile(result.data.profile);
			setOnboardingOpen(false);
			void logActivity("Completed local onboarding", "workspace");
			if (result.mode === "demo") showToast(result.notice);
		} catch (error) {
			showToast(`Onboarding could not be saved: ${errorMessage(error)}`);
		}
	}

	function navigateTo(nextScreen: AppScreen) {
		setScreen(nextScreen);
		if (nextScreen !== "projects" || backendMode !== "local") return;
		void jaelPort
			.listProjects()
			.then((result) => setProjects(result.data))
			.catch((error: unknown) =>
				showToast(`Project list could not be loaded: ${errorMessage(error)}`),
			);
	}

	return (
		<div className={`app-shell${collapsed ? " app-shell-collapsed" : ""}`}>
			<Sidebar
				active={screen}
				collapsed={collapsed}
				theme={theme}
				onCollapse={() => setCollapsed((value) => !value)}
				onNavigate={navigateTo}
				onNewSession={() => {
					setScreen("conversations");
					showToast("New local conversation draft. No model is connected.");
				}}
				onSearch={() => setPaletteOpen(true)}
				onCreateProject={() => setModal("project")}
			/>
			<div className="app-main">
				<Header
					screen={screen}
					onSearch={() => setPaletteOpen(true)}
					onNavigate={navigateTo}
					onToast={showToast}
				/>
				<main className="main-content" id="main-content">
					{screen === "home" && (
						<HomeScreen
							profileName={
								onboardingProfile?.personalGreeting
									? onboardingProfile.displayName
									: ""
							}
							workspaceName={workspaceName}
							backendMode={backendMode}
							onNavigate={navigateTo}
							onToast={showToast}
							onSend={sendMessage}
							onOpenContext={() => setModal("context")}
							onOpenTools={() => setModal("tools")}
						/>
					)}
					{screen === "blueprint" && (
						<BlueprintScreen onNavigate={navigateTo} onToast={showToast} />
					)}
					{screen === "settings" && (
						<SettingsScreen
							backendMode={backendMode}
							theme={theme}
							density={density}
							reduceMotion={reduceMotion}
							onThemeChange={setTheme}
							onDensityChange={setDensity}
							onReduceMotionChange={setReduceMotion}
							onToast={showToast}
						/>
					)}
					{screen !== "home" &&
						screen !== "blueprint" &&
						screen !== "settings" && (
							<FeatureScreen
								screen={screen}
								projects={projects}
								conversations={conversations}
								activity={activity}
								knowledge={knowledge}
								onNavigate={navigateTo}
								onToast={showToast}
								onCreateProject={() => setModal("project")}
								onOpenProject={openProject}
								onRenameProject={renameProject}
								onArchiveProject={archiveProject}
								onSendMessage={sendMessage}
							/>
						)}
				</main>
			</div>
			{paletteOpen && (
				<CommandPalette
					onClose={() => setPaletteOpen(false)}
					onNavigate={navigateTo}
				/>
			)}
			<Modal
				kind={modal}
				onClose={() => setModal(null)}
				onCreateProject={addProject}
				onToast={showToast}
			/>
			{hydrated && onboardingOpen && (
				<OnboardingDialog
					onComplete={finishOnboarding}
					onSkip={() => finishOnboarding(null)}
				/>
			)}
			<div
				className={`toast${toast ? " toast-visible" : ""}`}
				role="status"
				aria-live="polite"
			>
				{toast}
			</div>
		</div>
	);
}

type ActivityInputCategory =
	"workspace" | "project" | "conversation" | "settings" | "task";
