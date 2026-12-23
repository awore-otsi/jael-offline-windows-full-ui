import { Monitor, Moon, ShieldCheck, Sun } from "lucide-react";
import { useState } from "react";
import type { Density, Theme } from "../types";

type SettingsSection =
	| "general"
	| "appearance"
	| "privacy"
	| "data-storage"
	| "models"
	| "advanced"
	| "about";

const settingsSections: { id: SettingsSection; label: string }[] = [
	{ id: "general", label: "General" },
	{ id: "appearance", label: "Appearance" },
	{ id: "privacy", label: "Privacy" },
	{ id: "data-storage", label: "Data & storage" },
	{ id: "models", label: "Models & providers" },
	{ id: "advanced", label: "Advanced" },
	{ id: "about", label: "About Jael" },
];

type Props = {
	backendMode: "local" | "demo" | "unavailable";
	theme: Theme;
	density: Density;
	reduceMotion: boolean;
	onThemeChange: (theme: Theme) => void;
	onDensityChange: (density: Density) => void;
	onReduceMotionChange: (value: boolean) => void;
	onToast: (message: string) => void;
};

export function SettingsScreen({
	backendMode,
	theme,
	density,
	reduceMotion,
	onThemeChange,
	onDensityChange,
	onReduceMotionChange,
	onToast,
}: Props) {
	const [activeSection, setActiveSection] =
		useState<SettingsSection>("general");

	return (
		<div className="module-page settings-page">
			<header className="module-heading">
				<div className="module-title-row">
					<span className="module-icon">
						<Monitor size={21} />
					</span>
					<div>
						<div className="module-kicker">
							<span>LOCAL PREFERENCES</span>
							<span className="eyebrow-divider">/</span>
							<span>NO ACCOUNT</span>
						</div>
						<h1>Settings</h1>
					</div>
					<span
						className={`status-pill ${backendMode === "local" ? "status-muted" : "status-demo"}`}
					>
						{backendMode === "local"
							? "ON THIS DEVICE"
							: backendMode === "demo"
								? "DEMO SESSION"
								: "UNAVAILABLE"}
					</span>
				</div>
				<p>
					{backendMode === "local"
						? "Appearance and onboarding preferences are stored in Jael’s local app data. No account, provider credentials, or external connection is configured."
						: backendMode === "demo"
							? "This browser keeps preference changes in the current demo session only. Open Jael for Windows to persist them locally."
							: "Local settings could not be loaded or saved. No account or external connection is configured."}
				</p>
			</header>
			<div className="settings-layout">
				<nav className="settings-nav" aria-label="Settings sections">
					{settingsSections.map((section) => (
						<button
							type="button"
							key={section.id}
							className={activeSection === section.id ? "is-active" : ""}
							aria-current={activeSection === section.id ? "page" : undefined}
							onClick={() => {
								setActiveSection(section.id);
								document
									.getElementById(`settings-${section.id}`)
									?.scrollIntoView?.({
										behavior: reduceMotion ? "auto" : "smooth",
										block: "start",
									});
							}}
						>
							{section.label}
						</button>
					))}
				</nav>
				<div className="settings-content">
					<section className="surface-panel">
						<div className="panel-heading">
							<h2 id="settings-appearance">Appearance</h2>
							<span
								className={`status-pill ${backendMode === "local" ? "status-muted" : "status-demo"}`}
							>
								{backendMode === "local"
									? "LOCAL"
									: backendMode === "demo"
										? "DEMO"
										: "UNAVAILABLE"}
							</span>
						</div>
						<p className="settings-description">
							Choose how Jael looks on this device.
						</p>
						<div className="theme-choice-row">
							<button
								type="button"
								aria-pressed={theme === "dark"}
								className={`theme-choice${theme === "dark" ? " is-selected" : ""}`}
								onClick={() => onThemeChange("dark")}
							>
								<span className="theme-swatch theme-swatch-dark">
									<Moon size={18} />
								</span>
								<strong>Dark</strong>
								<small>Signal teal on ink</small>
							</button>
							<button
								type="button"
								aria-pressed={theme === "light"}
								className={`theme-choice${theme === "light" ? " is-selected" : ""}`}
								onClick={() => onThemeChange("light")}
							>
								<span className="theme-swatch theme-swatch-light">
									<Sun size={18} />
								</span>
								<strong>Light</strong>
								<small>Deep teal on paper</small>
							</button>
						</div>
					</section>
					<section className="surface-panel">
						<div className="panel-heading">
							<h2 id="settings-general">Workspace density</h2>
						</div>
						<fieldset className="segmented-control">
							<legend className="sr-only">Workspace density</legend>
							<button
								type="button"
								aria-pressed={density === "comfortable"}
								className={density === "comfortable" ? "is-selected" : ""}
								onClick={() => onDensityChange("comfortable")}
							>
								Comfortable
							</button>
							<button
								type="button"
								aria-pressed={density === "compact"}
								className={density === "compact" ? "is-selected" : ""}
								onClick={() => onDensityChange("compact")}
							>
								Compact
							</button>
						</fieldset>
					</section>
					<section className="surface-panel">
						<div className="panel-heading">
							<h2>Motion</h2>
						</div>
						<label className="setting-toggle">
							<span>
								<strong>Reduce motion</strong>
								<small>Use fewer animated transitions in the interface.</small>
							</span>
							<input
								type="checkbox"
								checked={reduceMotion}
								onChange={(event) => onReduceMotionChange(event.target.checked)}
							/>
						</label>
					</section>
					<section className="surface-panel">
						<div className="panel-heading">
							<h2 id="settings-privacy">Privacy & capabilities</h2>
						</div>
						<div className="policy-callout">
							<ShieldCheck size={18} />
							<div>
								<strong>Offline demo mode</strong>
								<p>
									No provider credentials, web requests, model inference, agent
									actions, telemetry, or project synchronization are configured.
								</p>
							</div>
						</div>
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast(
									"No permissions were granted and no credentials were read.",
								)
							}
						>
							Review local privacy note
						</button>
					</section>
					<section className="surface-panel">
						<div className="panel-heading">
							<h2 id="settings-data-storage">Uninstall and local data</h2>
							<span className="status-pill status-muted">KEEP BY DEFAULT</span>
						</div>
						<p className="settings-description">
							Uninstall preserves the local WebView profile. This build does not
							offer a purge option and will not delete user data automatically.
						</p>
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast("User data is retained by default on uninstall.")
							}
						>
							Review retention policy
						</button>
					</section>
					<section className="surface-panel">
						<div className="panel-heading">
							<h2 id="settings-models">Models & providers</h2>
							<span className="status-pill status-muted">UNAVAILABLE</span>
						</div>
						<p className="settings-description">
							No local model, remote provider, or NIKA connection is configured.
							This interface does not collect or store credentials.
						</p>
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast("Provider setup is disabled in this offline preview.")
							}
						>
							Connection setup unavailable
						</button>
					</section>
					<section className="surface-panel">
						<div className="panel-heading">
							<h2 id="settings-advanced">Advanced controls</h2>
							<span className="status-pill status-muted">DISABLED</span>
						</div>
						<p className="settings-description">
							Task execution, terminal access, service management, diagnostics
							export, and recovery operations are not available in this UI
							build.
						</p>
						<button
							type="button"
							className="button-secondary"
							onClick={() => onToast("No diagnostics were collected or sent.")}
						>
							Review offline controls
						</button>
					</section>
					<section className="about-card" id="settings-about">
						<img
							src={
								theme === "dark"
									? "/jael-logo-dark.png"
									: "/jael-logo-light.png"
							}
							alt="Jael"
						/>
						<div>
							<strong>Jael</strong>
							<span>Jael - Created by OTSI Ltd.</span>
							<small>UI preview · unsigned Windows pipeline</small>
						</div>
						<button
							type="button"
							className="text-button"
							onClick={() =>
								onToast(
									"Jael - Created by OTSI Ltd. · Source build · No code-signing certificate configured.",
								)
							}
						>
							About <span>→</span>
						</button>
					</section>
				</div>
			</div>
		</div>
	);
}
