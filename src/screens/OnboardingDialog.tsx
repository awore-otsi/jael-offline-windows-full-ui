import {
	ArrowLeft,
	ArrowRight,
	Check,
	Code2,
	Globe2,
	Layers,
	LockKeyhole,
	PenTool,
	Search,
	ShieldCheck,
	Sparkles,
} from "lucide-react";
import { useState } from "react";
import type { OnboardingPreferences } from "../types";

const steps = [
	"Welcome",
	"Profile",
	"Goals",
	"Experience",
	"Workspace",
	"Models",
	"Privacy",
	"Review",
];
const goalOptions = [
	{ label: "Research", icon: Globe2 },
	{ label: "Design", icon: PenTool },
	{ label: "Code", icon: Code2 },
	{ label: "Build apps", icon: Layers },
];
const goals = goalOptions.map((goal) => goal.label);

type Props = {
	onComplete: (preferences: OnboardingPreferences) => void;
	onSkip: () => void;
};

export function OnboardingDialog({ onComplete, onSkip }: Props) {
	const [step, setStep] = useState(0);
	const [profileName, setProfileName] = useState("");
	const [personalGreeting, setPersonalGreeting] = useState(true);
	const [selectedGoals, setSelectedGoals] = useState<string[]>([
		"Research",
		"Design",
	]);
	const [experience, setExperience] =
		useState<OnboardingPreferences["experience"]>("Exploring");

	function toggleGoal(goal: string) {
		setSelectedGoals((current) =>
			current.includes(goal)
				? current.filter((item) => item !== goal)
				: [...current, goal],
		);
	}

	function continueFlow() {
		if (step === steps.length - 1) {
			onComplete({
				displayName: profileName.trim(),
				personalGreeting,
				selectedGoals,
				experience,
			});
			return;
		}
		setStep((current) => Math.min(steps.length - 1, current + 1));
	}

	return (
		<div className="onboarding-backdrop">
			<section
				className={`onboarding-dialog onboarding-step-${step}`}
				role="dialog"
				aria-modal="true"
				aria-labelledby="onboarding-title"
			>
				<header className="onboarding-header">
					<span>Jael</span>
					<span className="onboarding-header-spacer" />
					<button type="button" className="text-button" onClick={onSkip}>
						Skip setup <ArrowRight size={15} />
					</button>
				</header>
				<div className="onboarding-content">
					<div className="onboarding-step-label">
						{steps[step]} <span>·</span> {step + 1} of {steps.length}
					</div>
					{step === 0 && (
						<div className="onboarding-welcome">
							<span className="onboarding-hero-mark">
								<img src="/mark-teal.png" alt="" />
							</span>
							<h1 id="onboarding-title">Welcome to Jael</h1>
							<p>One workspace to research, design, code and build.</p>
							<div className="onboarding-goal-preview">
								{goalOptions.map(({ label, icon: Icon }) => (
									<div className="onboarding-goal-card" key={label}>
										{label === "Research" ? (
											<span
												className="onboarding-research-icon"
												aria-hidden="true"
											>
												<Icon size={42} strokeWidth={1.7} />
												<Search size={24} strokeWidth={2} />
											</span>
										) : (
											<Icon size={42} strokeWidth={1.7} />
										)}
										<span>{label}</span>
									</div>
								))}
							</div>
							<button
								type="button"
								className="button-primary onboarding-start"
								onClick={continueFlow}
							>
								Get started <ArrowRight size={17} />
							</button>
							<small>
								<ShieldCheck size={24} strokeWidth={1.5} />
								No account required
							</small>
						</div>
					)}
					{step === 1 && (
						<div className="onboarding-form">
							<h1 id="onboarding-title">What should we call you?</h1>
							<p>Choose how Jael greets you on Home.</p>
							<label htmlFor="display-name">Display name</label>
							<input
								id="display-name"
								value={profileName}
								maxLength={48}
								onChange={(event) => setProfileName(event.target.value)}
								placeholder="Optional"
							/>
							<label className="checkbox-row">
								<input
									type="checkbox"
									checked={personalGreeting}
									onChange={(event) =>
										setPersonalGreeting(event.target.checked)
									}
								/>
								<span>Personal greeting</span>
							</label>
							<small>
								Your display name is optional and never changes permissions.
							</small>
						</div>
					)}
					{step === 2 && (
						<div className="onboarding-form">
							<h1 id="onboarding-title">What shall we work on?</h1>
							<p>Choose a few starting points. You can change these later.</p>
							<div className="onboarding-choice-grid">
								{goals.map((goal) => (
									<button
										type="button"
										className={`onboarding-choice${selectedGoals.includes(goal) ? " is-selected" : ""}`}
										key={goal}
										aria-pressed={selectedGoals.includes(goal)}
										onClick={() => toggleGoal(goal)}
									>
										<span>
											{selectedGoals.includes(goal) && <Check size={15} />}
										</span>
										{goal}
									</button>
								))}
							</div>
							<small>
								Selections only personalize the local demo workspace.
							</small>
						</div>
					)}
					{step === 3 && (
						<div className="onboarding-form">
							<h1 id="onboarding-title">How do you like to work?</h1>
							<p>
								Set a starting point for the workspace. This does not enable any
								service.
							</p>
							<div className="onboarding-radio-list">
								{(
									[
										"Exploring",
										"Focused projects",
										"Building with code",
									] as const
								).map((item) => (
									<label className="onboarding-radio" key={item}>
										<input
											type="radio"
											name="experience"
											checked={experience === item}
											onChange={() => setExperience(item)}
										/>
										<span>
											<strong>{item}</strong>
											<small>
												{item === "Exploring"
													? "Try the tools at your own pace."
													: item === "Focused projects"
														? "Keep work grouped by project."
														: "Start with App Studio and Development."}
											</small>
										</span>
									</label>
								))}
							</div>
						</div>
					)}
					{step === 4 && (
						<div className="onboarding-form">
							<h1 id="onboarding-title">Your workspace</h1>
							<p>Jael starts as a local desktop workspace.</p>
							<div className="onboarding-info-card">
								<Sparkles size={18} />
								<div>
									<strong>Personal workspace</strong>
									<small>
										Available offline for local UI previews. Teams and
										synchronization are not connected.
									</small>
								</div>
							</div>
							<div className="onboarding-info-card">
								<LockKeyhole size={18} />
								<div>
									<strong>Private by default</strong>
									<small>
										No account, remote storage, or external service is
										configured.
									</small>
								</div>
							</div>
						</div>
					)}
					{step === 5 && (
						<div className="onboarding-form">
							<h1 id="onboarding-title">Models and providers</h1>
							<p>
								Connect a model when you are ready. No credentials are collected
								in this build.
							</p>
							<div className="provider-choice">
								<span className="provider-status-dot" />
								<div>
									<strong>No model connected</strong>
									<small>
										Local demo mode · No inference or external request will run
									</small>
								</div>
								<span className="status-pill status-muted">OFFLINE</span>
							</div>
							<button
								type="button"
								className="button-secondary"
								onClick={() => setStep(6)}
							>
								Configure later <ArrowRight size={15} />
							</button>
						</div>
					)}
					{step === 6 && (
						<div className="onboarding-form">
							<h1 id="onboarding-title">Privacy first</h1>
							<p>Jael is currently a UI-only offline demonstration.</p>
							<ul className="privacy-list">
								<li>No model calls or provider connections</li>
								<li>No file uploads, indexing, or remote storage</li>
								<li>No credentials requested or saved</li>
								<li>Local preferences only</li>
							</ul>
							<small>
								These controls describe the intended product boundary; they do
								not replace backend enforcement.
							</small>
						</div>
					)}
					{step === 7 && (
						<div className="onboarding-form">
							<h1 id="onboarding-title">You are all set</h1>
							<p>Review your local workspace preferences.</p>
							<div className="review-row">
								<span>Display name</span>
								<strong>{profileName.trim() || "Not set"}</strong>
							</div>
							<div className="review-row">
								<span>Starting points</span>
								<strong>
									{selectedGoals.length
										? selectedGoals.join(", ")
										: "None selected"}
								</strong>
							</div>
							<div className="review-row">
								<span>Experience</span>
								<strong>{experience}</strong>
							</div>
							<div className="review-row">
								<span>Model access</span>
								<strong>Offline demo</strong>
							</div>
						</div>
					)}
				</div>
				<footer className="onboarding-footer">
					<nav className="onboarding-stepper" aria-label="Onboarding steps">
						{steps.map((label, index) => (
							<button
								type="button"
								aria-label={`Go to ${label}`}
								aria-current={step === index ? "step" : undefined}
								className={
									step === index
										? "is-current"
										: index < step
											? "is-complete"
											: ""
								}
								key={label}
								onClick={() => setStep(index)}
							>
								<span>{index < step ? <Check size={12} /> : null}</span>
							</button>
						))}
					</nav>
					<div className="onboarding-footer-actions">
						{step > 0 && (
							<button
								type="button"
								className="button-secondary"
								onClick={() => setStep((current) => Math.max(0, current - 1))}
							>
								<ArrowLeft size={15} />
								Back
							</button>
						)}
						{step > 0 && (
							<button
								type="button"
								className="button-primary"
								onClick={continueFlow}
							>
								{step === steps.length - 1 ? "Finish setup" : "Continue"}
								<ArrowRight size={15} />
							</button>
						)}
					</div>
				</footer>
			</section>
		</div>
	);
}
