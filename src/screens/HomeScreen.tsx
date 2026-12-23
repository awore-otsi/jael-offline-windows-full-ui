import {
	AppWindow,
	ArrowUp,
	ChevronDown,
	FileText,
	Image,
	type LucideIcon,
	Mic,
	Paperclip,
	Search,
	SlidersHorizontal,
	Video,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { AppScreen } from "../types";

const quickActions: { label: string; screen: AppScreen; icon: LucideIcon }[] = [
	{ label: "Build an app", screen: "app-studio", icon: AppWindow },
	{ label: "Research", screen: "research", icon: Search },
	{ label: "Create an image", screen: "multimodal", icon: Image },
	{ label: "Create a video", screen: "multimodal", icon: Video },
	{ label: "Analyse a file", screen: "knowledge", icon: FileText },
	{ label: "More", screen: "specialist", icon: ChevronDown },
];

const moreActions: { label: string; screen: AppScreen }[] = [
	{ label: "Design a UI", screen: "design" },
	{ label: "Create a presentation", screen: "specialist" },
	{ label: "Write a document", screen: "knowledge" },
	{ label: "Generate audio", screen: "multimodal" },
	{ label: "Create a diagram", screen: "specialist" },
	{ label: "Build a website", screen: "development" },
	{ label: "Work on existing code", screen: "development" },
	{ label: "Automate a task", screen: "agents" },
];

type Props = {
	profileName: string;
	onNavigate: (screen: AppScreen) => void;
	onToast: (message: string) => void;
	onSend: (message: string) => void;
	onOpenContext: () => void;
	onOpenTools: () => void;
};

export function HomeScreen({
	profileName,
	onNavigate,
	onToast,
	onSend,
	onOpenContext,
	onOpenTools,
}: Props) {
	const [message, setMessage] = useState("");
	const [mode, setMode] = useState("Auto");
	const [moreOpen, setMoreOpen] = useState(false);

	useEffect(() => {
		if (!moreOpen) return;
		function closeOnEscape(event: KeyboardEvent) {
			if (event.key === "Escape") setMoreOpen(false);
		}
		function closeOnOutsidePointer(event: PointerEvent) {
			if (
				event.target instanceof Element &&
				!event.target.closest("[data-more-actions], .quick-actions-more")
			) {
				setMoreOpen(false);
			}
		}
		window.addEventListener("keydown", closeOnEscape);
		window.addEventListener("pointerdown", closeOnOutsidePointer);
		return () => {
			window.removeEventListener("keydown", closeOnEscape);
			window.removeEventListener("pointerdown", closeOnOutsidePointer);
		};
	}, [moreOpen]);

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
					<h1 id="home-heading">
						{profileName
							? `What shall we work on, ${profileName}?`
							: "What shall we work on?"}
					</h1>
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
								Auto model <span className="chevron-down">⌄</span>
							</button>
							<button
								className="icon-button composer-icon"
								type="button"
								onClick={() =>
									onToast("Voice input is unavailable in this offline demo.")
								}
								aria-label="Voice input"
								title="Voice input"
							>
								<Mic size={18} strokeWidth={1.8} />
							</button>
							<button
								className="send-button"
								type="button"
								onClick={submit}
								aria-label="Save local draft"
								title="Save as a local demo draft"
							>
								<ArrowUp size={20} strokeWidth={2} />
							</button>
						</div>
					</div>
				</article>

				<nav className="quick-actions" aria-label="Start a workflow">
					{quickActions.map(({ label, screen, icon: Icon }) =>
						label === "More" ? (
							<button
								className="quick-actions-more"
								type="button"
								key={label}
								aria-haspopup="dialog"
								aria-expanded={moreOpen}
								onClick={() => setMoreOpen((open) => !open)}
							>
								More
								<Icon size={15} strokeWidth={1.7} aria-hidden="true" />
							</button>
						) : (
							<button
								type="button"
								key={label}
								onClick={() => onNavigate(screen)}
							>
								<Icon size={15} strokeWidth={1.7} aria-hidden="true" />
								{label}
							</button>
						),
					)}
				</nav>
				{moreOpen && (
					<section
						className="quick-actions-menu"
						data-more-actions
						role="dialog"
						aria-label="More actions"
					>
						<header className="header-popover-heading">
							<h2>More actions</h2>
							<button
								type="button"
								aria-label="Close menu"
								onClick={() => setMoreOpen(false)}
							>
								×
							</button>
						</header>
						<div className="quick-actions-menu-list">
							{moreActions.map((item) => (
								<button
									key={item.label}
									type="button"
									onClick={() => {
										setMoreOpen(false);
										onNavigate(item.screen);
									}}
								>
									<span>
										{item.label}
										<small>Draft</small>
									</span>
									<span aria-hidden="true">›</span>
								</button>
							))}
						</div>
						<footer className="quick-actions-menu-footer">
							<button
								type="button"
								onClick={() => {
									setMoreOpen(false);
									onNavigate("blueprint");
								}}
							>
								All capabilities
							</button>
							<button
								type="button"
								onClick={() => {
									setMoreOpen(false);
									onNavigate("settings");
								}}
							>
								Customise shortcuts
							</button>
						</footer>
					</section>
				)}
			</div>
		</section>
	);
}
