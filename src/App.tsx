import { invoke } from "@tauri-apps/api/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandPalette } from "./components/CommandPalette";
import { Header } from "./components/Header";
import { Modal } from "./components/Modal";
import { NavigationPanel } from "./components/NavigationPanel";
import { Sidebar } from "./components/Sidebar";
import { BlueprintScreen } from "./screens/BlueprintScreen";
import { FeatureScreen } from "./screens/FeatureScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { OnboardingDialog } from "./screens/OnboardingDialog";
import { SettingsScreen } from "./screens/SettingsScreen";
import { jaelPort } from "./services/jaelPort";
import type {
	AppScreen,
	DemoConversation,
	Density,
	LocalActivity,
	LocalProject,
	ModalKind,
	OnboardingPreferences,
	SidebarPanel,
	Theme,
} from "./types";

export type Result = { requestId: string } & (
	| { success: true; data: { launches: number }; completedAt: string }
	| {
			success: false;
			error: {
				code: string;
				message: string;
				category: string;
				retryable: boolean;
			};
			occurredAt: string;
	  }
);
export const read = (scope: string) =>
	invoke<Result>("diagnostics_get_summary", { request: { scope } });

type Preferences = { theme: Theme; density: Density; reduceMotion: boolean };
const PREFERENCE_KEY = "jael.ui-preferences.v1";
const ONBOARDING_KEY = "jael.onboarding-complete.v1";
const ONBOARDING_PROFILE_KEY = "jael.onboarding-profile.v1";
const onboardingGoals = new Set(["Research", "Design", "Code", "Build apps"]);
const onboardingExperiences = [
	"Exploring",
	"Focused projects",
	"Building with code",
] as const;
const DEFAULT_PREFERENCES: Preferences = {
	theme: "dark",
	density: "comfortable",
	reduceMotion: false,
};
const initialProjects: LocalProject[] = [
	{
		id: "coastal-access",
		name: "Coastal access",
		description: "Sample planning workspace",
		updatedAt: "Today",
		status: "Demo",
	},
	{
		id: "field-notes",
		name: "Field notes",
		description: "Illustrative local research notes",
		updatedAt: "Yesterday",
		status: "Demo",
	},
];

function loadPreferences(): Preferences {
	try {
		const saved = localStorage.getItem(PREFERENCE_KEY);
		if (!saved) return DEFAULT_PREFERENCES;
		const value = JSON.parse(saved) as Partial<Preferences>;
		return {
			theme: value.theme === "light" ? "light" : "dark",
			density: value.density === "compact" ? "compact" : "comfortable",
			reduceMotion: value.reduceMotion === true,
		};
	} catch {
		return DEFAULT_PREFERENCES;
	}
}

function shouldShowOnboarding() {
	try {
		return localStorage.getItem(ONBOARDING_KEY) !== "true";
	} catch {
		return true;
	}
}

function loadOnboardingPreferences(): OnboardingPreferences | null {
	try {
		const saved = localStorage.getItem(ONBOARDING_PROFILE_KEY);
		if (!saved) return null;
		const value = JSON.parse(saved) as Partial<OnboardingPreferences>;
		return {
			displayName:
				typeof value.displayName === "string"
					? value.displayName.slice(0, 48)
					: "",
			personalGreeting: value.personalGreeting === true,
			selectedGoals: Array.isArray(value.selectedGoals)
				? value.selectedGoals.filter((goal) => onboardingGoals.has(goal))
				: [],
			experience: onboardingExperiences.includes(
				value.experience as (typeof onboardingExperiences)[number],
			)
				? (value.experience as OnboardingPreferences["experience"])
				: "Exploring",
		};
	} catch {
		return null;
	}
}

export function App() {
	const [screen, setScreen] = useState<AppScreen>("home");
	const [collapsed, setCollapsed] = useState(false);
	const [paletteOpen, setPaletteOpen] = useState(false);
	const [navPanel, setNavPanel] = useState<SidebarPanel | null>(null);
	const [modal, setModal] = useState<ModalKind>(null);
	const [theme, setTheme] = useState<Theme>(() => loadPreferences().theme);
	const [density, setDensity] = useState<Density>(
		() => loadPreferences().density,
	);
	const [reduceMotion, setReduceMotion] = useState(
		() => loadPreferences().reduceMotion,
	);
	const [onboardingOpen, setOnboardingOpen] = useState(shouldShowOnboarding);
	const [onboardingProfile, setOnboardingProfile] =
		useState<OnboardingPreferences | null>(loadOnboardingPreferences);
	const [projects, setProjects] = useState(initialProjects);
	const [conversations, setConversations] = useState<DemoConversation[]>([]);
	const [activity, setActivity] = useState<LocalActivity[]>([]);
	const [toast, setToast] = useState("");
	const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		document.documentElement.dataset.density = density;
		document.documentElement.dataset.reduceMotion = reduceMotion
			? "true"
			: "false";
		try {
			localStorage.setItem(
				PREFERENCE_KEY,
				JSON.stringify({ theme, density, reduceMotion }),
			);
		} catch {
			setToast(
				"Preferences could not be saved. This session will continue without persistence.",
			);
		}
	}, [theme, density, reduceMotion]);

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setPaletteOpen(true);
			}
			if (event.key === "Escape") {
				setPaletteOpen(false);
				setNavPanel(null);
				setModal(null);
			}
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	const showToast = useCallback((message: string) => {
		setToast(message);
		if (toastTimer.current) window.clearTimeout(toastTimer.current);
		toastTimer.current = window.setTimeout(() => setToast(""), 3600);
	}, []);

	const navigate = useCallback((nextScreen: AppScreen) => {
		setScreen(nextScreen);
		setNavPanel(null);
	}, []);

	function openPanel(panel: SidebarPanel) {
		setNavPanel((current) => (current === panel ? null : panel));
	}

	function logActivity(message: string) {
		const entry = jaelPort.recordActivity(message);
		setActivity((current) => [entry, ...current]);
	}

	function addProject(name: string, description: string) {
		const result = jaelPort.createProject({ name, description });
		setProjects((current) => [result.data, ...current]);
		logActivity(`Created local demo project “${name}”`);
		setScreen("projects");
		showToast(result.notice);
	}

	function deleteProject(id: string) {
		const project = projects.find((item) => item.id === id);
		if (!project) return;
		if (
			!window.confirm(
				`Delete the local demo project “${project.name}”? This only removes its in-memory sample record.`,
			)
		)
			return;
		const result = jaelPort.deleteProject(project);
		setProjects((current) =>
			current.filter((item) => item.id !== result.data.id),
		);
		logActivity(`Removed local demo project “${project.name}”`);
		showToast(result.notice);
	}

	function sendMessage(message: string) {
		const result = jaelPort.saveConversationDraft(message);
		setConversations((current) => [result.data, ...current]);
		logActivity("Saved a local conversation draft");
		setScreen("conversations");
		showToast(result.notice);
	}

	function finishOnboarding(preferences: OnboardingPreferences | null) {
		try {
			localStorage.setItem(ONBOARDING_KEY, "true");
			if (preferences) {
				localStorage.setItem(
					ONBOARDING_PROFILE_KEY,
					JSON.stringify(preferences),
				);
			} else {
				localStorage.removeItem(ONBOARDING_PROFILE_KEY);
			}
		} catch {
			showToast(
				"Onboarding is complete for this session; browser storage is unavailable.",
			);
		}
		setOnboardingProfile(preferences);
		setOnboardingOpen(false);
		logActivity("Completed local onboarding");
	}

	return (
		<div
			className={`app-shell${collapsed ? " app-shell-collapsed" : ""}`}
			onPointerDown={(event) => {
				if (
					event.target instanceof Element &&
					!event.target.closest(
						".sidebar, [data-nav-panel], [data-keep-nav-panel]",
					)
				) {
					setNavPanel(null);
				}
			}}
		>
			<Sidebar
				active={screen}
				collapsed={collapsed}
				projects={projects}
				profileName={onboardingProfile?.displayName.trim() ?? ""}
				openPanel={navPanel}
				theme={theme}
				onCollapse={() => setCollapsed((value) => !value)}
				onNavigate={navigate}
				onOpenPanel={openPanel}
					onNewSession={() => {
						navigate("home");
					}}
				onSearch={() => {
					setNavPanel(null);
					setPaletteOpen(true);
				}}
				onCreateProject={() => {
					setNavPanel(null);
					setModal("project");
				}}
			/>
			{navPanel && (
				<NavigationPanel
					key={navPanel}
					kind={navPanel}
					activeScreen={screen}
					profileName={onboardingProfile?.displayName.trim() ?? ""}
					theme={theme}
					onClose={() => setNavPanel(null)}
					onNavigate={navigate}
					onToast={showToast}
					onStartOnboarding={() => {
						setNavPanel(null);
						setOnboardingOpen(true);
						setModal(null);
					}}
				/>
			)}
			<div className="app-main">
				<Header
					screen={screen}
					theme={theme}
					onSearch={() => {
						setNavPanel(null);
						setPaletteOpen(true);
					}}
					onNavigate={navigate}
					onOpenPanel={openPanel}
					onCreateProject={() => {
						setNavPanel(null);
						setModal("project");
					}}
					onToggleTheme={() =>
						setTheme((current) => (current === "dark" ? "light" : "dark"))
					}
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
							onNavigate={navigate}
							onToast={showToast}
							onSend={sendMessage}
							onOpenContext={() => setModal("context")}
							onOpenTools={() => setModal("tools")}
						/>
					)}
					{screen === "blueprint" && (
						<BlueprintScreen onNavigate={navigate} onToast={showToast} />
					)}
					{screen === "settings" && (
						<SettingsScreen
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
								onNavigate={navigate}
								onToast={showToast}
								onCreateProject={() => setModal("project")}
								onDeleteProject={deleteProject}
								onSendMessage={sendMessage}
							/>
						)}
				</main>
			</div>
			{paletteOpen && (
				<CommandPalette
					onClose={() => setPaletteOpen(false)}
					onNavigate={navigate}
				/>
			)}
			<Modal
				kind={modal}
				onClose={() => setModal(null)}
				onCreateProject={addProject}
				onToast={showToast}
			/>
			{onboardingOpen && (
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
