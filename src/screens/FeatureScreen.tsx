import {
	ArrowRight,
	Bot,
	Check,
	CirclePlay,
	CircleStop,
	Code2,
	Compass,
	FileText,
	FlaskConical,
	FolderOpen,
	Image,
	Layers,
	MessageCircle,
	Music2,
	Network,
	Plus,
	RefreshCw,
	ShieldCheck,
	Video,
} from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { multimodalCatalog } from "../data/catalog";
import {
	type AppScreen,
	type DemoConversation,
	type KnowledgePlaceholder,
	type LocalActivity,
	type LocalProject,
	screenDefinitions,
} from "../types";

type Props = {
	screen: AppScreen;
	projects: LocalProject[];
	conversations: DemoConversation[];
	activity: LocalActivity[];
	knowledge: KnowledgePlaceholder[];
	onNavigate: (screen: AppScreen) => void;
	onToast: (message: string) => void;
	onCreateProject: () => void;
	onOpenProject: (id: string) => void;
	onRenameProject: (id: string) => void;
	onArchiveProject: (id: string, archived: boolean) => void;
	onSendMessage: (message: string) => void;
};

const sampleResults = [
	{
		title: "Coastal access: sample planning notes",
		source: "Local sample · not verified",
		detail:
			"A sample finding with an illustrative source trail. It is not the result of a live search.",
	},
	{
		title: "Design handoff: selected context",
		source: "Demo project · local only",
		detail:
			"One sample resource is ready to appear in the next workspace view.",
	},
	{
		title: "Workspace readiness",
		source: "Offline status",
		detail:
			"Local editing remains available; model and provider operations are not connected.",
	},
];

const workflowSteps = [
	"Research",
	"Design Studio",
	"App Studio",
	"Development",
];
const specialists = [
	"Website research",
	"Data analysis",
	"Diagrams",
	"3D workspace",
	"Code review",
	"Knowledge search",
	"Translation",
	"Automation",
];
function ScreenBadge({ label = "DEMO ONLY" }: { label?: string }) {
	return (
		<span
			className={`status-pill ${label === "LOCAL" || label === "ARCHIVED" ? "status-muted" : "status-demo"}`}
		>
			<span className="status-dot" />
			{label}
		</span>
	);
}

function Panel({
	title,
	action,
	children,
}: {
	title: string;
	action?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section className="surface-panel">
			<div className="panel-heading">
				<h2>{title}</h2>
				{action}
			</div>
			{children}
		</section>
	);
}

function DemoRun({ onToast }: { onToast: (message: string) => void }) {
	const [state, setState] = useState<"idle" | "running" | "stopped" | "done">(
		"idle",
	);
	const text =
		state === "running"
			? "Waiting for a real capability. This demo does not dispatch a task."
			: state === "stopped"
				? "Stopped locally. No worker or external request was started."
				: state === "done"
					? "Demo complete. No generated result was produced."
					: "Ready to preview a task lifecycle without executing work.";
	return (
		<div className="demo-run-card">
			<div className="demo-run-top">
				<span className={`run-indicator run-${state}`} />
				<div>
					<strong>
						{state === "idle"
							? "Ready"
							: state === "done"
								? "Complete"
								: state[0].toUpperCase() + state.slice(1)}
					</strong>
					<small>Simulated task · no backend</small>
				</div>
				<span className="mono-label">00:00</span>
			</div>
			<p>{text}</p>
			<div className="run-steps">
				<span className={state !== "idle" ? "step-complete" : ""}>Queued</span>
				<span
					className={
						state === "running"
							? "step-current"
							: state === "done"
								? "step-complete"
								: ""
					}
				>
					Working
				</span>
				<span className={state === "done" ? "step-complete" : ""}>Result</span>
			</div>
			<div className="run-actions">
				{state === "idle" && (
					<button
						type="button"
						className="button-primary"
						onClick={() => {
							setState("running");
							onToast(
								"Demo started locally. No task was sent to a model or worker.",
							);
						}}
					>
						<CirclePlay size={16} />
						Start demo
					</button>
				)}
				{state === "running" && (
					<>
						<button
							type="button"
							className="button-secondary"
							onClick={() => {
								setState("stopped");
								onToast("Demo stopped. No external operation was running.");
							}}
						>
							<CircleStop size={16} />
							Stop
						</button>
						<button
							type="button"
							className="button-secondary"
							onClick={() => setState("done")}
						>
							<Check size={16} />
							Finish demo
						</button>
					</>
				)}
				{(state === "stopped" || state === "done") && (
					<button
						type="button"
						className="button-secondary"
						onClick={() => setState("running")}
					>
						<RefreshCw size={15} />
						Retry demo
					</button>
				)}
			</div>
		</div>
	);
}

export function FeatureScreen({
	screen,
	projects,
	conversations,
	activity,
	knowledge,
	onNavigate,
	onToast,
	onCreateProject,
	onOpenProject,
	onRenameProject,
	onArchiveProject,
	onSendMessage,
}: Props) {
	const [showArchivedProjects, setShowArchivedProjects] = useState(false);
	const visibleProjects = projects.filter((project) =>
		showArchivedProjects
			? project.status === "archived"
			: project.status === "active",
	);
	const definition =
		screenDefinitions.find((item) => item.id === screen) ??
		screenDefinitions[0];
	const [query, setQuery] = useState("");
	const [message, setMessage] = useState("");
	const [selectedFile, setSelectedFile] = useState("");
	const fileInput = useRef<HTMLInputElement>(null);
	const Icon =
		screen === "research"
			? FlaskConical
			: screen === "design"
				? Image
				: screen === "app-studio"
					? Layers
					: screen === "development"
						? Code2
						: screen === "agents"
							? Bot
							: screen === "context"
								? Network
								: screen === "conversations"
									? MessageCircle
									: FolderOpen;

	if (screen === "projects") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
				/>
				<Panel
					title="Your projects"
					action={
						<button
							type="button"
							className="button-primary"
							onClick={onCreateProject}
						>
							<Plus size={15} />
							New project
						</button>
					}
				>
					<div className="project-list">
						{visibleProjects.length ? (
							visibleProjects.map((project) => (
								<article className="project-row" key={project.id}>
									<span className="project-tile">
										<FolderOpen size={19} />
									</span>
									<div className="project-details">
										<strong>{project.name}</strong>
										<span>{project.description}</span>
										<small>
											Updated {new Date(project.updatedAt).toLocaleDateString()}{" "}
											· {project.demo ? "Demo record" : "Stored on this device"}
										</small>
									</div>
									<ScreenBadge
										label={
											project.status === "archived"
												? "ARCHIVED"
												: project.demo
													? "DEMO"
													: "LOCAL"
										}
									/>
									<div className="project-actions">
										<button
											type="button"
											className="text-button"
											onClick={() => onOpenProject(project.id)}
										>
											Open <ArrowRight size={14} />
										</button>
										<button
											type="button"
											className="text-button"
											onClick={() => onRenameProject(project.id)}
										>
											Rename
										</button>
										<button
											type="button"
											className="text-button"
											onClick={() =>
												onArchiveProject(
													project.id,
													project.status !== "archived",
												)
											}
										>
											{project.status === "archived" ? "Restore" : "Archive"}
										</button>
									</div>
								</article>
							))
						) : (
							<div className="empty-state">
								<span>
									{showArchivedProjects
										? "No archived projects"
										: "No active projects"}
								</span>
								<small>
									Project records remain on this device until you archive them.
								</small>
							</div>
						)}
					</div>
					<p className="panel-footnote">
						Projects are local records only. Jael does not create or execute
						project files in this build.
					</p>
				</Panel>
				<Panel title="Project lifecycle">
					<div className="inline-actions">
						<button
							type="button"
							className="button-secondary"
							onClick={() => setShowArchivedProjects((value) => !value)}
						>
							{showArchivedProjects
								? "Show active projects"
								: `Show archived projects (${projects.filter((project) => project.status === "archived").length})`}
						</button>
					</div>
				</Panel>
			</div>
		);
	}

	if (screen === "conversations") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
				/>
				<div className="conversation-layout">
					<Panel title="Recent conversations">
						<div className="conversation-list">
							{conversations.length ? (
								conversations.map((item) => (
									<button
										type="button"
										className="conversation-item"
										key={item.id}
										onClick={() =>
											onToast(
												"This local draft has no model response or remote conversation history.",
											)
										}
									>
										<MessageCircle size={16} />
										<span>{item.text}</span>
										<span className="demo-dot-label">
											{item.demo ? "Demo draft" : "Local draft"}
										</span>
									</button>
								))
							) : (
								<div className="empty-state">
									<MessageCircle size={22} />
									<strong>No conversations yet</strong>
									<span>
										Start a local demo draft. Model responses are unavailable
										offline.
									</span>
								</div>
							)}
						</div>
					</Panel>
					<Panel title="Conversation preview">
						<div className="conversation-preview">
							<div className="message-bubble assistant-bubble">
								<span className="message-label">JAEL · DEMO</span>
								<p>
									This is a local conversation preview. No model request has
									been sent.
								</p>
							</div>
							{conversations.length > 0 && (
								<div className="message-bubble user-bubble">
									<span className="message-label">LOCAL DRAFT</span>
									<p>{conversations[0].text}</p>
								</div>
							)}
						</div>
						<div className="mini-composer">
							<label className="sr-only" htmlFor="conversation-draft">
								Write a local demo message
							</label>
							<textarea
								id="conversation-draft"
								rows={2}
								value={message}
								onChange={(event) => setMessage(event.target.value)}
								placeholder="Write a local demo message…"
							/>
							<button
								type="button"
								className="send-button"
								aria-label="Save demo draft"
								onClick={() => {
									if (!message.trim()) return onToast("Write a message first.");
									onSendMessage(message.trim());
									setMessage("");
								}}
							>
								<ArrowRight size={17} />
							</button>
						</div>
						<p className="panel-footnote">
							Messages stay in this session and are not sent to a provider.
						</p>
					</Panel>
				</div>
			</div>
		);
	}

	if (screen === "research") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
				/>
				<Panel title="New research brief">
					<div className="search-row">
						<label className="sr-only" htmlFor="research-query">
							Research topic
						</label>
						<input
							id="research-query"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="What should the research preview cover?"
						/>
						<button
							type="button"
							className="button-primary"
							onClick={() =>
								onToast(
									query.trim()
										? `Preview prepared for “${query.trim()}”. No search or source verification occurred.`
										: "Add a research topic to prepare a demo preview.",
								)
							}
						>
							<FlaskConical size={15} />
							Preview run
						</button>
					</div>
					<div className="source-chips">
						<span>Source scope</span>
						<button
							type="button"
							onClick={() =>
								onToast(
									"Sample sources only. No browser or web search is active.",
								)
							}
						>
							Local sample set
						</button>
						<button
							type="button"
							onClick={() =>
								onToast("External sources are unavailable while offline.")
							}
						>
							External sources · unavailable
						</button>
					</div>
				</Panel>
				<div className="two-column-layout">
					<Panel title="Sample findings">
						<div className="result-list">
							{sampleResults.map((result) => (
								<article className="result-row" key={result.title}>
									<div className="result-icon">
										<FileText size={17} />
									</div>
									<div>
										<strong>{result.title}</strong>
										<small>{result.source}</small>
										<p>{result.detail}</p>
										<button
											type="button"
											className="text-button"
											onClick={() =>
												onToast(
													"Sample provenance is illustrative and has not been verified.",
												)
											}
										>
											Inspect provenance <ArrowRight size={14} />
										</button>
									</div>
								</article>
							))}
						</div>
					</Panel>
					<Panel title="Task lifecycle">
						<DemoRun onToast={onToast} />
					</Panel>
				</div>
			</div>
		);
	}

	if (screen === "design") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
					actions={
						<button
							type="button"
							className="button-primary"
							onClick={() =>
								onToast(
									"Canvas changes are not persisted or exported in this UI preview.",
								)
							}
						>
							<Plus size={15} />
							New canvas
						</button>
					}
				/>
				<div className="design-layout">
					<Panel title="Canvas · Coastal access">
						<div className="canvas-preview">
							<div className="canvas-topline">
								<span>Desktop · 1280 × 800</span>
								<span>Unpublished demo</span>
							</div>
							<div className="mock-canvas">
								<span className="mock-canvas-kicker">FIELD NOTES</span>
								<strong>
									Coastal access,
									<br />
									made clearer.
								</strong>
								<p>A sample composition for a local design handoff.</p>
								<button
									type="button"
									onClick={() =>
										onToast("Preview only. No design asset was generated.")
									}
								>
									Explore the coast
								</button>
							</div>
						</div>
					</Panel>
					<div className="design-side">
						<Panel title="Layers">
							<button
								className="layer-row layer-selected"
								type="button"
								onClick={() => onToast("Selected sample hero layer.")}
							>
								<Layers size={15} />
								Hero composition
							</button>
							<button
								className="layer-row"
								type="button"
								onClick={() => onToast("Selected sample navigation layer.")}
							>
								<Layers size={15} />
								Navigation
							</button>
							<button
								className="layer-row"
								type="button"
								onClick={() => onToast("Selected sample footer layer.")}
							>
								<Layers size={15} />
								Footer
							</button>
						</Panel>
						<Panel title="Handoff">
							<p className="muted-copy">
								Selected sample context keeps its source label.
							</p>
							<button
								type="button"
								className="button-secondary full-width"
								onClick={() => onNavigate("context")}
							>
								Review context bundle <ArrowRight size={15} />
							</button>
						</Panel>
					</div>
				</div>
			</div>
		);
	}

	if (screen === "app-studio") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
					actions={
						<button
							type="button"
							className="button-primary"
							onClick={() =>
								onToast(
									"Build preview is simulated. No application code was generated.",
								)
							}
						>
							<CirclePlay size={15} />
							Preview build
						</button>
					}
				/>
				<div className="two-column-layout">
					<Panel title="Project brief">
						<div className="brief-preview">
							<span className="eyebrow">DEMO PROJECT</span>
							<h3>Coastal access</h3>
							<p>
								Plan a clear, accessible guide to public shoreline paths and
								amenities.
							</p>
							<div className="tag-row">
								<span>Local-only</span>
								<span>No backend</span>
								<span>Not generated</span>
							</div>
						</div>
						<div className="inline-actions">
							<button
								type="button"
								className="button-secondary"
								onClick={() =>
									onToast(
										"Brief editor is a local demo; no generated files were changed.",
									)
								}
							>
								Edit brief
							</button>
							<button
								type="button"
								className="button-secondary"
								onClick={() => onNavigate("development")}
							>
								Open Development
							</button>
						</div>
					</Panel>
					<Panel title="Source structure">
						<div className="file-tree">
							<span>
								<FolderOpen size={15} /> coastal-access-demo
							</span>
							<span className="indent">
								<FileText size={15} /> brief.md <em>sample</em>
							</span>
							<span className="indent">
								<FileText size={15} /> screen-map.json <em>sample</em>
							</span>
							<span className="indent">
								<Code2 size={15} /> not-generated.tsx <em>preview only</em>
							</span>
						</div>
						<DemoRun onToast={onToast} />
					</Panel>
				</div>
			</div>
		);
	}

	if (screen === "development") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
					actions={
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast(
									"Terminal and arbitrary command execution are intentionally unavailable.",
								)
							}
						>
							Terminal unavailable
						</button>
					}
				/>
				<div className="dev-layout">
					<Panel title="Project files">
						<div className="file-tree">
							<span>
								<FolderOpen size={15} /> coastal-access-demo
							</span>
							<span className="indent">
								<FileText size={15} /> README.md
							</span>
							<span className="indent">
								<Code2 size={15} /> src
							</span>
							<span className="indent indent-more">
								<Code2 size={15} /> App.tsx
							</span>
							<span className="indent indent-more">
								<Code2 size={15} /> styles.css
							</span>
						</div>
						<button
							type="button"
							className="button-secondary full-width"
							onClick={() =>
								onToast(
									"Local file editing is not connected to this sample tree.",
								)
							}
						>
							Open sample file
						</button>
					</Panel>
					<Panel title="Change preview">
						<div className="diff-view">
							<div>
								<span className="diff-mark">~</span>
								<strong>src/App.tsx</strong>
								<span className="diff-count">Preview only</span>
							</div>
							<pre>{`// Sample diff — not generated or applied\n+ export function CoastalGuide() {\n+   return <main>Sample preview</main>\n+ }`}</pre>
						</div>
						<DemoRun onToast={onToast} />
					</Panel>
				</div>
			</div>
		);
	}

	if (screen === "agents") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
					actions={
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast(
									"Task creation is preview-only; no agent or external tool will run.",
								)
							}
						>
							New task
						</button>
					}
				/>
				<div className="two-column-layout">
					<Panel title="Task queue">
						<div className="task-list">
							<article className="task-row">
								<span className="task-state task-waiting" />
								<div>
									<strong>Prepare shoreline summary</strong>
									<small>Waiting for approval · local demo</small>
								</div>
								<span className="mono-label">DEMO</span>
							</article>
							<article className="task-row">
								<span className="task-state task-stopped" />
								<div>
									<strong>Check accessibility notes</strong>
									<small>Stopped · sample task</small>
								</div>
								<button
									type="button"
									className="text-button"
									onClick={() =>
										onToast("Retry is simulated; no task was dispatched.")
									}
								>
									Retry
								</button>
							</article>
						</div>
					</Panel>
					<Panel title="Approval boundary">
						<div className="policy-callout">
							<ShieldCheck size={19} />
							<div>
								<strong>Nothing runs without a real backend</strong>
								<p>
									Targets, permissions, confirmations, and stop controls are
									demonstrated only. No command or external action is executed.
								</p>
							</div>
						</div>
						<DemoRun onToast={onToast} />
					</Panel>
				</div>
			</div>
		);
	}

	if (screen === "knowledge") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
					actions={
						<>
							<button
								type="button"
								className="button-secondary"
								onClick={() => fileInput.current?.click()}
							>
								Choose local file
							</button>
							<input
								ref={fileInput}
								className="sr-only"
								type="file"
								accept=".pdf,.txt,.md,.docx,.xlsx,.csv,.pptx,.png,.jpg,.jpeg,.wav,.mp3,.mp4"
								onChange={(event) => {
									const file = event.target.files?.[0];
									if (!file) return;
									if (file.size > 25 * 1024 * 1024) {
										onToast("File is larger than the 25 MB local demo limit.");
										event.target.value = "";
										return;
									}
									setSelectedFile(
										`${file.name} · ${Math.round(file.size / 1024)} KB`,
									);
									onToast(
										"File selected locally. It was not uploaded, parsed, or indexed.",
									);
								}}
							/>
							<button
								type="button"
								className="button-primary"
								onClick={() =>
									onToast(
										"Export preview is unavailable: no export file was created.",
									)
								}
							>
								Export preview
							</button>
						</>
					}
				/>
				<div className="two-column-layout">
					<Panel title="Collections">
						<div className="collection-card">
							<div className="collection-icon">
								<FolderOpen size={18} />
							</div>
							<div>
								<strong>Coastal access notes</strong>
								<small>4 sample resources · local demo</small>
							</div>
							<button
								className="text-button"
								type="button"
								onClick={() =>
									onToast("Sample collection opened; no index is connected.")
								}
							>
								Open <ArrowRight size={14} />
							</button>
						</div>
						<div className="file-rows">
							{knowledge.map((item) => (
								<button
									className="file-row"
									type="button"
									key={item.id}
									onClick={() => {
										setSelectedFile(item.title);
										onToast(item.description);
									}}
								>
									<FileText size={15} />
									<span>{item.title}</span>
									<span className="demo-dot-label">
										{item.demo ? "Demo" : item.status}
									</span>
								</button>
							))}
						</div>
						{selectedFile && (
							<p className="selected-file">Selected: {selectedFile}</p>
						)}
					</Panel>
					<Panel title="Import & processing">
						<div className="policy-callout">
							<ShieldCheck size={18} />
							<div>
								<strong>Local file boundary</strong>
								<p>
									A file can be selected in this view, but parsing, indexing,
									and cross-file answers are not implemented.
								</p>
							</div>
						</div>
						<p className="panel-footnote">
							Supported examples: PDF, text, Markdown, Office files, images,
							audio, video.
						</p>
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast("Import stopped. No file was read or copied.")
							}
						>
							Cancel import preview
						</button>
					</Panel>
				</div>
			</div>
		);
	}

	if (screen === "models") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
				/>
				<div className="model-banner">
					<span className="model-status-dot" />
					<div>
						<strong>Provider access unavailable</strong>
						<p>
							This shell does not connect to a model runtime or gateway. No
							credentials are requested or stored.
						</p>
					</div>
					<span className="status-pill status-muted">OFFLINE</span>
				</div>
				<div className="model-grid">
					{[
						"Local runtime",
						"Provider catalogue",
						"NIKA AI Hub",
						"Capability routing",
					].map((item) => (
						<article className="model-card" key={item}>
							<span className="model-card-icon">
								<ShieldCheck size={18} />
							</span>
							<h3>{item}</h3>
							<p>
								Configuration and health states are visible; connection and
								inference are not active.
							</p>
							<button
								type="button"
								className="text-button"
								onClick={() =>
									onToast(
										"No network test occurred. This provider remains unavailable.",
									)
								}
							>
								Inspect setup <ArrowRight size={14} />
							</button>
						</article>
					))}
				</div>
			</div>
		);
	}

	if (screen === "multimodal") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
				/>
				<div className="model-grid">
					{(multimodalCatalog.length
						? multimodalCatalog
						: [
								"Image generation/editing",
								"Video generation/processing",
								"Audio generation/transcription",
								"Professional documents",
								"Spreadsheets",
								"Presentations",
							]
					).map((feature, index) => {
						const title =
							typeof feature === "string"
								? feature
								: (feature["Requirement / source AC"] ??
									feature.Scope ??
									`Multimodal feature ${index + 1}`);
						return (
							<article className="model-card" key={title}>
								<span className="model-card-icon">
									{index % 3 === 0 ? (
										<Image size={18} />
									) : index % 3 === 1 ? (
										<Video size={18} />
									) : (
										<Music2 size={18} />
									)}
								</span>
								<span className="eyebrow">
									{typeof feature === "string"
										? "LOCAL PREVIEW"
										: (feature["Requirement / source AC"] ?? "SOURCE REGISTER")}
								</span>
								<h3>{title}</h3>
								<p>
									Workflow surface only. No media is generated, transformed,
									analyzed, or exported.
								</p>
								<button
									type="button"
									className="text-button"
									onClick={() =>
										onToast(
											"This tool is shown in the Blueprint UI; its engine is unavailable.",
										)
									}
								>
									Open preview <ArrowRight size={14} />
								</button>
							</article>
						);
					})}
				</div>
			</div>
		);
	}

	if (screen === "specialist") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
				/>
				<div className="model-grid">
					{specialists.map((item) => (
						<article className="model-card specialist-card" key={item}>
							<span className="model-card-icon">
								<Compass size={18} />
							</span>
							<span className="status-pill status-muted">PREVIEW</span>
							<h3>{item}</h3>
							<p>
								Discoverable product surface. No crawler, execution, or remote
								operation is active.
							</p>
							<button
								type="button"
								className="text-button"
								onClick={() => onToast(`${item} is a UI-only demo surface.`)}
							>
								Open workflow <ArrowRight size={14} />
							</button>
						</article>
					))}
				</div>
			</div>
		);
	}

	if (screen === "context") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
				/>
				<Panel title="Research → Design → App Studio → Development">
					<div className="handoff-flow">
						{workflowSteps.map((step, index) => {
							const route: AppScreen =
								index === 0
									? "research"
									: index === 1
										? "design"
										: index === 2
											? "app-studio"
											: "development";
							return (
								<div className="handoff-step" key={step}>
									<span className="handoff-index">
										{String(index + 1).padStart(2, "0")}
									</span>
									<div>
										<strong>{step}</strong>
										<small>
											{index === 0
												? "Sample findings"
												: index === 1
													? "Selected design context"
													: index === 2
														? "App brief"
														: "Sample project"}
										</small>
									</div>
									<button
										type="button"
										className="icon-button"
										onClick={() => onNavigate(route)}
										aria-label={`Open ${step}`}
									>
										<ArrowRight size={16} />
									</button>
								</div>
							);
						})}
					</div>
					<div className="policy-callout">
						<ShieldCheck size={18} />
						<div>
							<strong>Provenance is illustrative</strong>
							<p>
								The demo shows how context could travel; no file, resource, or
								permission is actually transferred.
							</p>
						</div>
					</div>
				</Panel>
				<Panel title="Context controls">
					<div className="inline-actions">
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast("Context preview contains sample data only.")
							}
						>
							Preview bundle
						</button>
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast(
									"No external handoff is available in this offline shell.",
								)
							}
						>
							Create handoff preview
						</button>
					</div>
				</Panel>
			</div>
		);
	}

	if (screen === "activity") {
		return (
			<div className="module-page">
				<PageHeading
					icon={Icon}
					title={definition.title}
					description={definition.description}
					onToast={onToast}
					actions={
						<button
							type="button"
							className="button-secondary"
							onClick={() =>
								onToast("Activity export is unavailable; no file was created.")
							}
						>
							Export preview
						</button>
					}
				/>
				<Panel title="Recent activity">
					<div className="activity-list">
						{activity.map((item) => (
							<div className="activity-row" key={item.id}>
								<span className="activity-mark" />
								<div>
									<strong>{item.message}</strong>
									<small>
										{item.category} ·{" "}
										{new Date(item.createdAt).toLocaleString()} · {item.status}
										{item.progress !== null ? ` · ${item.progress}%` : ""}
										{item.durationMs !== null ? ` · ${item.durationMs} ms` : ""}
									</small>
								</div>
								<span className="demo-dot-label">
									{item.demo ? "Demo" : "Stored locally"}
								</span>
							</div>
						))}
					</div>
					{!activity.length && (
						<div className="empty-state">
							<span>No activity yet</span>
							<small>
								Saved local actions and explicitly labelled demo steps appear
								here.
							</small>
						</div>
					)}
				</Panel>
				<Panel title="Diagnostics">
					<div className="inline-status">
						<span className="status-pill status-muted">NOT CONNECTED</span>
						<span>
							No runtime or provider health checks are being performed.
						</span>
						<button
							type="button"
							className="text-button"
							onClick={() => onToast("No diagnostics were collected or sent.")}
						>
							View privacy note
						</button>
					</div>
				</Panel>
			</div>
		);
	}

	return (
		<div className="module-page">
			<PageHeading
				icon={Icon}
				title={definition.title}
				description={definition.description}
				onToast={onToast}
			/>
			<div className="two-column-layout">
				<Panel title="Workspace overview">
					<div className="overview-stats">
						<div>
							<strong>
								{projects
									.filter((project) => project.status === "active")
									.length.toString()
									.padStart(2, "0")}
							</strong>
							<span>Local projects</span>
						</div>
						<div>
							<strong>
								{conversations.length.toString().padStart(2, "0")}
							</strong>
							<span>Saved drafts</span>
						</div>
						<div>
							<strong>0</strong>
							<span>Connected providers</span>
						</div>
					</div>
					<div className="overview-links">
						<button type="button" onClick={() => onNavigate("projects")}>
							Projects <ArrowRight size={14} />
						</button>
						<button type="button" onClick={() => onNavigate("agents")}>
							Tasks <ArrowRight size={14} />
						</button>
						<button type="button" onClick={() => onNavigate("blueprint")}>
							Feature map <ArrowRight size={14} />
						</button>
					</div>
				</Panel>
				<Panel title="Capability status">
					<div className="status-list">
						<div>
							<span className="status-dot-muted" />
							<span>Local workspace</span>
							<strong>Ready</strong>
						</div>
						<div>
							<span className="status-dot-muted" />
							<span>Model runtime</span>
							<strong>Unavailable</strong>
						</div>
						<div>
							<span className="status-dot-muted" />
							<span>Remote services</span>
							<strong>Offline</strong>
						</div>
					</div>
				</Panel>
			</div>
		</div>
	);
}

function PageHeading({
	icon: Icon,
	title,
	description,
	onToast,
	actions,
}: {
	icon: typeof FolderOpen;
	title: string;
	description: string;
	onToast: (message: string) => void;
	actions?: ReactNode;
}) {
	return (
		<header className="module-heading">
			<div className="module-title-row">
				<span className="module-icon">
					<Icon size={21} strokeWidth={1.7} />
				</span>
				<div>
					<div className="module-kicker">
						<span>JAEL WORKSPACE</span>
						<span className="eyebrow-divider">/</span>
						<span>LOCAL DEMO</span>
					</div>
					<h1>{title}</h1>
				</div>
				<ScreenBadge />
			</div>
			<p>{description}</p>
			<div className="module-header-actions">
				{actions}
				<button
					type="button"
					className="button-secondary"
					onClick={() =>
						onToast(
							"This is an offline product preview. No backend operation is available.",
						)
					}
				>
					About this view
				</button>
			</div>
		</header>
	);
}
