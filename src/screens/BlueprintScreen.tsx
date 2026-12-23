import {
	ArrowRight,
	BookOpen,
	ChevronRight,
	CircleHelp,
	Search,
	ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
	acceptanceCatalog,
	multimodalCatalog,
	operationCatalog,
	permissionCatalog,
} from "../data/catalog";
import { type AppScreen, screenDefinitions } from "../types";

type Tab =
	| "screens"
	| "features"
	| "operations"
	| "permissions"
	| "acceptance"
	| "decisions";
type Props = {
	onNavigate: (screen: AppScreen) => void;
	onToast: (message: string) => void;
};

const sourceDecisions = [
	{
		id: "OWNER-01",
		title: "Single local owner",
		detail:
			"The product identity baseline is one local owner. This UI does not authenticate or enforce ownership.",
		reference: "Pre-build corrections · owner decision",
	},
	{
		id: "OWNER-02",
		title: "Four product pillars",
		detail:
			"Research, design, code, and app building remain in scope. The decision does not imply that their service engines are implemented.",
		reference: "Pre-build corrections · delivery direction",
	},
	{
		id: "FINDING-A",
		title: "Missing identity specification",
		detail:
			"JAEL-P2.2-R is the proposed replacement for the absent source. The absence remains recorded and approval of its detailed policy is not inferred.",
		reference: "Pre-build corrections · section A",
	},
	{
		id: "FINDING-B",
		title: "Overlapping operations specification",
		detail:
			"The consolidated 18-area rules retain source A, source B, and the operational addendum. Coverage and substantive sign-off are separate.",
		reference: "Pre-build corrections · section B",
	},
	{
		id: "FINDING-C",
		title: "Canonical command vocabulary",
		detail:
			"Use one proposed binding and authorization path per canonical operation. Operations with different targets or effects remain distinct.",
		reference: "Pre-build corrections · section C",
	},
	{
		id: "FINDING-D",
		title: "Corrected delivery order",
		detail:
			"The corrected work order and revised sprint ledger preserve the original task identifiers; this UI does not claim those tasks are complete.",
		reference: "Pre-build corrections · section D",
	},
];

function featureRoute(source: string): AppScreen {
	if (source.includes("AC04")) return "design";
	if (source.includes("AC05")) return "app-studio";
	if (/AC09|AC10|AC12|AC16/.test(source)) return "knowledge";
	if (source.includes("AC13")) return "context";
	if (/AC17|AC18/.test(source)) return "agents";
	if (source.includes("AC19")) return "specialist";
	if (/AC11|AC15/.test(source)) return "models";
	return "multimodal";
}

export function BlueprintScreen({ onNavigate, onToast }: Props) {
	const [tab, setTab] = useState<Tab>("screens");
	const [query, setQuery] = useState("");
	const [selectedOperation, setSelectedOperation] = useState<
		(typeof operationCatalog)[number] | null
	>(null);
	const normalized = query.trim().toLowerCase();
	const filteredOperations = useMemo(
		() =>
			operationCatalog.filter(
				(item) =>
					!normalized ||
					`${item.name} ${item.group} ${item.binding} ${item.guard} ${item.disposition} ${item.id}`
						.toLowerCase()
						.includes(normalized),
			),
		[normalized],
	);
	const filteredPermissions = useMemo(
		() =>
			permissionCatalog.filter(
				(item) =>
					!normalized ||
					Object.values(item).join(" ").toLowerCase().includes(normalized),
			),
		[normalized],
	);
	const filteredAcceptance = useMemo(
		() =>
			acceptanceCatalog.filter(
				(item) =>
					!normalized ||
					Object.values(item).join(" ").toLowerCase().includes(normalized),
			),
		[normalized],
	);
	const filteredFeatures = useMemo(
		() =>
			multimodalCatalog.filter(
				(item) =>
					!normalized ||
					Object.values(item).join(" ").toLowerCase().includes(normalized),
			),
		[normalized],
	);
	const filteredDecisions = useMemo(
		() =>
			sourceDecisions.filter(
				(item) =>
					!normalized ||
					Object.values(item).join(" ").toLowerCase().includes(normalized),
			),
		[normalized],
	);

	return (
		<div className="module-page blueprint-page">
			<header className="module-heading">
				<div className="module-title-row">
					<span className="module-icon">
						<BookOpen size={21} />
					</span>
					<div>
						<div className="module-kicker">
							<span>SOURCE-TRACEABLE</span>
							<span className="eyebrow-divider">/</span>
							<span>NO BACKEND</span>
						</div>
						<h1>Blueprint UI</h1>
					</div>
					<span className="status-pill status-demo">
						<span className="status-dot" />
						UI PREVIEW
					</span>
				</div>
				<p>
					Explore the supplied product scope without implying that its backend
					capabilities are live.
				</p>
				<div className="blueprint-callout">
					<ShieldCheck size={17} />
					<span>
						Every listed capability below is a UI demonstration only. No
						operation, model, agent, provider, or external action is executed.
					</span>
				</div>
			</header>

			<div className="blueprint-toolbar">
				<div
					className="blueprint-tabs"
					role="tablist"
					aria-label="Blueprint sections"
				>
					{(
						[
							["screens", "Screens"],
							["features", "Feature register"],
							["operations", "Operation catalog"],
							["permissions", "Permission rules"],
							["acceptance", "Acceptance"],
							["decisions", "Source decisions"],
						] as [Tab, string][]
					).map(([value, label]) => (
						<button
							type="button"
							role="tab"
							aria-selected={tab === value}
							className={tab === value ? "is-selected" : ""}
							key={value}
							onClick={() => {
								setTab(value);
								setQuery("");
								setSelectedOperation(null);
							}}
						>
							{label}
						</button>
					))}
				</div>
				<label className="blueprint-search">
					<Search size={16} />
					<span className="sr-only">Filter this blueprint section</span>
					<input
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder={`Filter ${tab === "screens" ? "screens" : tab === "features" ? "features" : tab === "operations" ? "operations" : tab === "permissions" ? "rules" : tab === "acceptance" ? "scenarios" : "decisions"}…`}
					/>
				</label>
			</div>

			{tab === "screens" && (
				<section
					className="blueprint-grid"
					aria-label="Screen and feature ledger"
				>
					{screenDefinitions
						.filter(
							(item) =>
								!normalized ||
								`${item.label} ${item.title} ${item.description} ${item.source}`
									.toLowerCase()
									.includes(normalized),
						)
						.map((item) => (
							<article className="blueprint-card" key={item.id}>
								<div className="blueprint-card-top">
									<span className="source-id">{item.source}</span>
									<span
										className={`status-pill ${item.status === "Unavailable" ? "status-muted" : "status-demo"}`}
									>
										{item.status === "Unavailable"
											? "UNAVAILABLE"
											: item.status.toUpperCase()}
									</span>
								</div>
								<h2>{item.title}</h2>
								<p>{item.description}</p>
								<div className="blueprint-card-bottom">
									<button
										type="button"
										className="text-button"
										onClick={() =>
											item.id === "blueprint"
												? onToast("You are viewing the Blueprint UI.")
												: onNavigate(item.id)
										}
									>
										Open UI <ArrowRight size={14} />
									</button>
									<span>Local demo</span>
								</div>
							</article>
						))}
				</section>
			)}

			{tab === "features" && (
				<section
					className="acceptance-list"
					aria-label="Feature coverage register"
				>
					<div className="catalog-summary">
						<div>
							<strong>{filteredFeatures.length}</strong>
							<span>source feature records</span>
						</div>
						<p>
							Each item opens its UI surface only. Generation, processing,
							export, and provider calls remain unavailable.
						</p>
					</div>
					{filteredFeatures.map((item) => {
						const source = item["Requirement / source AC"] ?? "Source register";
						const route = featureRoute(source);
						return (
							<article className="acceptance-row" key={source}>
								<span className="source-id">{source}</span>
								<div>
									<h2>{item.Scope || "Feature requirement"}</h2>
									<p>
										{item.Test || "UI preview only"} ·{" "}
										{item.Gate || "No runtime gate"}
									</p>
									<small>
										Source mapping:{" "}
										{item["Proposed p.920 cross-reference"] ||
											item.Architecture ||
											"Blueprint feature surface"}
									</small>
								</div>
								<button
									type="button"
									className="text-button"
									onClick={() => onNavigate(route)}
								>
									Open UI surface <ArrowRight size={14} />
								</button>
							</article>
						);
					})}
					{!filteredFeatures.length && (
						<div className="empty-state">
							No feature records match this filter.
						</div>
					)}
				</section>
			)}

			{tab === "decisions" && (
				<section
					className="blueprint-grid"
					aria-label="Recorded source decisions"
				>
					{filteredDecisions.map((item) => (
						<article className="blueprint-card" key={item.id}>
							<div className="blueprint-card-top">
								<span className="source-id">{item.id}</span>
								<span className="status-pill status-muted">RECORDED</span>
							</div>
							<h2>{item.title}</h2>
							<p>{item.detail}</p>
							<div className="blueprint-card-bottom">
								<span>{item.reference}</span>
								<span>Approval not inferred</span>
							</div>
						</article>
					))}
					{!filteredDecisions.length && (
						<div className="empty-state">No decisions match this filter.</div>
					)}
				</section>
			)}

			{tab === "operations" && (
				<section className="catalog-panel">
					<div className="catalog-summary">
						<div>
							<strong>{filteredOperations.length}</strong>
							<span>operations in source register</span>
						</div>
						<p>
							Mapped to visible UI surfaces; execution is intentionally disabled
							in this no-backend build.
						</p>
					</div>
					<div className="catalog-table-wrap">
						<table className="catalog-table">
							<thead>
								<tr>
									<th>Operation</th>
									<th>Group</th>
									<th>Source</th>
									<th>Disposition</th>
									<th />
								</tr>
							</thead>
							<tbody>
								{filteredOperations.map((item) => (
									<tr key={item.id}>
										<td>
											<button
												type="button"
												className="catalog-link"
												onClick={() => setSelectedOperation(item)}
											>
												{item.name}
												<small>{item.binding}</small>
											</button>
										</td>
										<td>{item.group}</td>
										<td className="mono-label">{item.id}</td>
										<td>
											<span className="status-pill status-muted">
												Preview only
											</span>
										</td>
										<td>
											<button
												className="icon-button"
												type="button"
												aria-label={`Inspect ${item.name}`}
												onClick={() => setSelectedOperation(item)}
											>
												<ChevronRight size={16} />
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
						{!filteredOperations.length && (
							<div className="empty-state">
								No operations match this filter.
							</div>
						)}
					</div>
				</section>
			)}

			{tab === "permissions" && (
				<section
					className="permission-grid"
					aria-label="Permission rule register"
				>
					{filteredPermissions.map((item) => (
						<article
							className="permission-card"
							key={`${item.Rule ?? "rule"}-${item.Action ?? "action"}`}
						>
							<div className="permission-card-head">
								<span className="source-id">{item.Rule}</span>
								<span className="status-pill status-muted">DEMO RULE</span>
							</div>
							<h2>{item.Action}</h2>
							<dl>
								<div>
									<dt>Owner</dt>
									<dd>{item.Awore}</dd>
								</div>
								<div>
									<dt>Worker</dt>
									<dd>{item.Worker}</dd>
								</div>
								<div>
									<dt>Negative check</dt>
									<dd>{item["Negative check"]}</dd>
								</div>
							</dl>
							<button
								type="button"
								className="text-button"
								onClick={() =>
									onToast(
										"This rule is visible as a design requirement; it is not enforced by the frontend.",
									)
								}
							>
								Inspect rule <ArrowRight size={14} />
							</button>
						</article>
					))}
				</section>
			)}

			{tab === "acceptance" && (
				<section className="acceptance-list" aria-label="Acceptance scenarios">
					{filteredAcceptance.map((item) => (
						<article className="acceptance-row" key={item["Scenario ID"]}>
							<span className="source-id">{item["Scenario ID"]}</span>
							<div>
								<h2>{item.Scenario}</h2>
								<p>{item["Required result"]}</p>
								<small>
									Challenge: {item["Additional challenge"]} · Status:{" "}
									{item["Test status"]}
								</small>
							</div>
							<button
								type="button"
								className="text-button"
								onClick={() =>
									onToast(
										`${item["Scenario ID"]} is not run in this UI-only demo.`,
									)
								}
							>
								Details <ArrowRight size={14} />
							</button>
						</article>
					))}
				</section>
			)}

			{selectedOperation && (
				<div className="modal-backdrop">
					<section
						className="operation-detail"
						role="dialog"
						aria-modal="true"
						aria-labelledby="operation-detail-title"
					>
						<div className="drawer-header">
							<div>
								<span className="source-id">
									{selectedOperation.id} · line {selectedOperation.sourceLine}
								</span>
								<h2 id="operation-detail-title">{selectedOperation.name}</h2>
							</div>
							<button
								type="button"
								className="icon-button"
								aria-label="Close operation details"
								onClick={() => setSelectedOperation(null)}
							>
								×
							</button>
						</div>
						<div className="detail-badge">
							<span className="status-pill status-muted">NOT IMPLEMENTED</span>
							<span className="status-pill status-demo">UI ONLY</span>
						</div>
						<dl className="detail-list">
							<div>
								<dt>Source group</dt>
								<dd>{selectedOperation.group}</dd>
							</div>
							<div>
								<dt>Proposed binding</dt>
								<dd className="mono-label">
									{selectedOperation.binding || "—"}
								</dd>
							</div>
							<div>
								<dt>Request</dt>
								<dd>{selectedOperation.request || "Not specified"}</dd>
							</div>
							<div>
								<dt>Result</dt>
								<dd>{selectedOperation.result || "Not specified"}</dd>
							</div>
							<div>
								<dt>Primary guard</dt>
								<dd>{selectedOperation.guard || "Not specified"}</dd>
							</div>
							<div>
								<dt>Contract / failure test</dt>
								<dd>
									{selectedOperation.contract ||
										selectedOperation.negativeTest ||
										"See source register"}
								</dd>
							</div>
							<div>
								<dt>Source disposition</dt>
								<dd>
									{selectedOperation.disposition ||
										selectedOperation.treatment ||
										"Source-defined"}
								</dd>
							</div>
						</dl>
						<div className="drawer-note">
							<CircleHelp size={16} />
							<span>
								This action is not wired to a backend and cannot be run from
								Jael.
							</span>
						</div>
						<button
							type="button"
							className="button-secondary full-width"
							onClick={() => {
								setSelectedOperation(null);
								onToast("No operation was dispatched.");
							}}
						>
							Close
						</button>
					</section>
				</div>
			)}
		</div>
	);
}
