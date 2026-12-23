import {
	ArrowUp,
	Mic,
	Paperclip,
	SlidersHorizontal,
	Sparkles,
} from "lucide-react";
import { useState } from "react";
import type { AppScreen } from "../types";

const quickActions: { label: string; screen: AppScreen }[] = [
	{ label: "Build an app", screen: "app-studio" },
	{ label: "Research", screen: "research" },
	{ label: "Create an image", screen: "multimodal" },
	{ label: "Create a video", screen: "multimodal" },
	{ label: "Analyse a file", screen: "knowledge" },
	{ label: "More", screen: "specialist" },
];

type Props = {
	profileName: string;
	workspaceName: string;
	backendMode: "local" | "demo" | "unavailable";
	onNavigate: (screen: AppScreen) => void;
	onToast: (message: string) => void;
	onSend: (message: string) => void;
	onOpenContext: () => void;
	onOpenTools: () => void;
};

export function HomeScreen({
	profileName,
	workspaceName,
	backendMode,
	onNavigate,
	onToast,
	onSend,
	onOpenContext,
	onOpenTools,
}: Props) {
	const [message, setMessage] = useState("");
	const [mode, setMode] = useState("Auto");

	function submit() {
		const value = message.trim();
		if (!value) {
			onToast(
				"Write a message first. No request will be sent while Jael is offline.",
			);
			return;
		}
		onSend(value);
		setMessage("");
	}

	return (
		<section className="home-screen" aria-labelledby="home-heading">
			<div className="home-center">
				<div className="home-intro">
					<p className="eyebrow">
						{workspaceName.toUpperCase()}{" "}
						<span className="eyebrow-divider">/</span>{" "}
						{backendMode === "local"
							? "ON THIS DEVICE"
							: backendMode === "demo"
								? "DEMO MODE"
								: "LOCAL DATA UNAVAILABLE"}
					</p>
					<h1 id="home-heading">
						{profileName
							? `What shall we work on, ${profileName}?`
							: "What shall we work on?"}
					</h1>
					<p className="home-subtitle">
						{backendMode === "local"
							? "Your workspace is stored on this device. Model and provider operations remain unavailable."
							: backendMode === "demo"
								? "This browser is showing session-only sample data. Open Jael for Windows to use local persistence."
								: "Local workspace data could not be opened. No changes can be saved until storage is available."}
					</p>
				</div>

				<article className="composer" aria-label="Message composer">
					<label className="sr-only" htmlFor="home-message">
						Message Jael
					</label>
					<textarea
						id="home-message"
						value={message}
						onChange={(event) => setMessage(event.target.value)}
						placeholder="Ask, create, research, build or automate anything…"
						rows={2}
					/>
					<div className="composer-toolbar">
						<div className="composer-tools">
							<button
								className="icon-button composer-icon"
								type="button"
								onClick={onOpenContext}
								aria-label="Add context"
								title="Add context"
							>
								<Paperclip size={18} strokeWidth={1.8} />
							</button>
							<button
								className="icon-button composer-icon"
								type="button"
								onClick={onOpenTools}
								aria-label="Tools"
								title="Tools"
							>
								<SlidersHorizontal size={18} strokeWidth={1.8} />
							</button>
							<button
								className="composer-mode"
								type="button"
								onClick={() =>
									setMode((current) =>
										current === "Auto"
											? "Plan"
											: current === "Plan"
												? "Fast"
												: "Auto",
									)
								}
								aria-label={`Working mode: ${mode}`}
							>
								{mode}
								<span className="chevron-down">⌄</span>
							</button>
						</div>
						<div className="composer-tools composer-tools-right">
							<button
								className="composer-model"
								type="button"
								onClick={() => onNavigate("models")}
							>
								Unavailable model <span className="chevron-down">⌄</span>
							</button>
							<button
								className="icon-button composer-icon"
								type="button"
								onClick={() =>
									onToast("Voice input is unavailable in this offline demo.")
								}
								aria-label="Voice input unavailable"
								title="Voice input unavailable"
							>
								<Mic size={18} strokeWidth={1.8} />
							</button>
							<button
								className="send-button"
								type="button"
								onClick={submit}
								aria-label="Send to Jael"
								title="Save as a local demo draft"
							>
								<ArrowUp size={20} strokeWidth={2} />
							</button>
						</div>
					</div>
				</article>

				<nav className="quick-actions" aria-label="Start a workflow">
					{quickActions.map(({ label, screen }) => (
						<button
							type="button"
							key={label}
							onClick={() => onNavigate(screen)}
						>
							{label}
							{label === "More" && <span className="chevron-down">⌄</span>}
						</button>
					))}
				</nav>

				<div className="home-notice">
					<Sparkles size={15} strokeWidth={1.7} />
					<span>
						Demo actions stay on this device. No model request, upload, or
						external task runs.
					</span>
				</div>
			</div>
		</section>
	);
}
