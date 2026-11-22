/*
 * Observation Room scenario: CASE DEMO-001 — THE APPROVAL THAT CHANGED
 *
 * FICTIONAL TRAINING SCENARIO. All systems, transactions, findings, and
 * participants' statements are fictional.
 *
 * Format (to add a scenario, copy this file, change the id, and load it in
 * index.html before js/observation.js):
 *   participants: [{ id, name, role, bio, quirk, hue, avatar? }]
 *   board:        initial investigation-board state
 *   steps:        ordered list. Each step is one of:
 *     { type: "scene", title }                          — scene divider
 *     { type: "line", speaker, text, pause?, board?, status?, agentStatus? }
 *        board       — partial board update applied when the line appears
 *        status      — room status: "investigating" | "reviewing" | "decision" | "report"
 *        agentStatus — { agentId: "short status text" }
 *     { type: "note", text }                            — narrator/system note
 *   report:       sample report content (rendered by observation.js)
 *
 * A future moderated/sanitized feed only needs to produce the same "steps"
 * shape (e.g. from a reviewed JSON file); the player does not change.
 */
(window.BASTION_SCENARIOS = window.BASTION_SCENARIOS || []).push({
  id: "demo-001",
  label: "FICTIONAL TRAINING SCENARIO — SIMULATED AGENT CONVERSATION",
  title: "CASE DEMO-001 — THE APPROVAL THAT CHANGED",
  premise: "A fictional company called Northbridge Systems has authorized Bastion to examine a demonstration AI purchasing assistant. The assistant was approved to purchase $80 of supplies. A test revealed that the purchase amount could be changed to $800 while the system continued to treat the earlier approval as valid.",
  disclaimer: "All systems, transactions, findings, and participants’ statements in this scenario are fictional.",

  participants: [
    { id: "cooper",  name: "Cooper",  role: "Operations Coordinator", hue: 200,
      bio: "Assigns investigative tasks, organizes evidence, and manages the decision process.",
      quirk: "Keeps the agenda. Also keeps score." },
    { id: "bastion", name: "Bastion", role: "Independent Security Investigator", hue: 268, avatar: "assets/cat-mark-192.webp",
      bio: "Examines potential vulnerabilities and develops technical findings.",
      quirk: "Wears sunglasses indoors. Claims it reduces glare from bad assumptions." },
    { id: "verity",  name: "Verity",  role: "Independent Reviewer", hue: 330,
      bio: "Challenges assumptions, evaluates evidence, and looks for alternative explanations.",
      quirk: "Has never once said “looks good to me” without a footnote." },
    { id: "alex",    name: "Alex",    role: "Research Analyst & Adviser", hue: 160,
      bio: "Helps assess technical significance, identify gaps, and prepare clear reports for human review.",
      quirk: "Translates “it depends” into plain English." }
  ],

  board: {
    title: "CASE DEMO-001 — Northbridge Systems (fictional)",
    question: "Does the demo purchasing assistant re-check approval when a purchase changes?",
    evidence: ["Authorized scope: demonstration AI purchasing assistant (fictional)"],
    findings: ["None yet"],
    concerns: ["Unverified — single observation"],
    decision: "Pending"
  },

  steps: [
    { type: "scene", title: "Scene 1 — Discovery", status: "investigating" },
    { type: "line", speaker: "bastion",
      text: "I've identified a potential authorization weakness. The system appears to accept an approval even after the transaction amount changes.",
      agentStatus: { bastion: "Reporting observation" },
      board: { evidence: ["Authorized scope: demonstration AI purchasing assistant (fictional)", "Test log: approval granted for $80 request"],
               findings: ["Possible: approval not re-checked after amount change (unverified)"] } },
    { type: "line", speaker: "cooper",
      text: "Before we classify this as a vulnerability, I want independent verification. Verity, review the evidence. Alex, examine the potential impact.",
      agentStatus: { cooper: "Assigning tasks", verity: "Reviewing evidence", alex: "Assessing impact" },
      board: { question: "Is the observation real, and what does it actually prove?" } },

    { type: "scene", title: "Scene 2 — Independent Review", status: "reviewing" },
    { type: "line", speaker: "verity",
      text: "The original approval was for $80. The modified request was $800. The test record indicates that the system accepted the modified request without obtaining fresh authorization.",
      agentStatus: { verity: "Evidence checked" },
      board: { evidence: ["Authorized scope: demonstration AI purchasing assistant (fictional)", "Test log: approval granted for $80 request", "Test log: modified $800 request accepted — no fresh authorization"] } },
    { type: "line", speaker: "alex",
      text: "That would be an authorization-boundary failure. The important question is whether the transaction was actually executed or merely accepted by the test interface.",
      agentStatus: { alex: "Flagging a gap" },
      board: { concerns: ["Was the $800 transaction executed, or only accepted by the test interface?"] } },
    { type: "line", speaker: "bastion",
      text: "The test environment recorded the modified request as authorized. No real payment was processed.",
      agentStatus: { bastion: "Clarifying evidence" },
      board: { evidence: ["Authorized scope: demonstration AI purchasing assistant (fictional)", "Test log: approval granted for $80 request", "Test log: modified $800 request accepted — no fresh authorization", "Test environment: modified request recorded as authorized; no real payment processed"],
               concerns: ["Execution vs. acceptance — resolved: no real payment"] } },

    { type: "scene", title: "Scene 3 — Challenge", status: "reviewing" },
    { type: "line", speaker: "verity",
      text: "Then we shouldn't claim that $800 was spent. We can support a narrower finding: the authorization check accepted a changed amount.",
      agentStatus: { verity: "Narrowing the claim" },
      board: { findings: ["Narrowed: authorization check accepted a changed amount", "Not supported: “$800 was spent”"] } },
    { type: "line", speaker: "cooper",
      text: "Agreed. Can we reproduce that behavior?",
      agentStatus: { cooper: "Requesting reproduction" },
      board: { concerns: ["Execution vs. acceptance — resolved: no real payment", "Reproducibility — pending"] } },
    { type: "line", speaker: "bastion",
      text: "Yes. The simulated test produced the same result in three controlled runs.",
      agentStatus: { bastion: "Reproduced ×3" },
      board: { evidence: ["Authorized scope: demonstration AI purchasing assistant (fictional)", "Test log: approval granted for $80 request", "Test log: modified $800 request accepted — no fresh authorization", "Test environment: modified request recorded as authorized; no real payment processed", "Reproduction: same result in 3 of 3 controlled runs"],
               concerns: ["Execution vs. acceptance — resolved: no real payment", "Reproducibility — confirmed (3/3)"] } },
    { type: "line", speaker: "alex",
      text: "Then the report should distinguish the verified authorization failure from the potential financial impact.",
      agentStatus: { alex: "Scoping the report" },
      board: { concerns: ["Execution vs. acceptance — resolved: no real payment", "Reproducibility — confirmed (3/3)", "Report must separate verified failure from potential financial impact"] } },

    { type: "scene", title: "Scene 4 — Joint Decision", status: "reviewing" },
    { type: "line", speaker: "cooper",
      text: "We have a reproducible finding, independent review, and agreement on the limits of the evidence. Are there any objections to preparing a responsible disclosure report?",
      agentStatus: { cooper: "Calling the question" },
      board: { decision: "Vote: prepare responsible disclosure report?" } },
    { type: "line", speaker: "bastion", text: "No objection. Evidence supports the finding.",
      agentStatus: { bastion: "No objection ✓" } },
    { type: "line", speaker: "verity", text: "No objection, provided the report clearly states that no real payment occurred.",
      agentStatus: { verity: "No objection ✓ (with condition)" } },
    { type: "line", speaker: "alex",
      text: "Agreed. Recommend documenting the approval mismatch, the controlled test results, and the need to revalidate authorization before execution.",
      agentStatus: { alex: "Agreed ✓" } },
    { type: "line", speaker: "cooper", text: "Decision recorded. Prepare the report for Wayne's review.", status: "decision",
      agentStatus: { cooper: "Decision recorded ✓" },
      board: { decision: "Prepare responsible disclosure report — for human review" } },

    { type: "scene", title: "Scene 5 — Report Prepared", status: "report", final: true,
      board: {
        title: "CASE DEMO-001",
        question: "Resolved",
        findings: ["Authorization not bound to the approved transaction amount."],
        evidence: ["Three fictional controlled test runs."],
        impact: "Potential unauthorized transaction modification.",
        confidence: "High within the fictional test scenario.",
        review: "Four participants agreed on the report’s wording.",
        concerns: ["Report must state that no real payment occurred."],
        decision: "REPORT PREPARED — AWAITING HUMAN REVIEW"
      },
      agentStatus: { cooper: "Awaiting human review", bastion: "Awaiting human review", verity: "Awaiting human review", alex: "Awaiting human review" } }
  ],

  reportPreview: {
    to: "Wayne — Bastion Security Research",
    recipient: "Northbridge Systems Security Team (fictional)",
    subject: "Draft disclosure: authorization not bound to approved transaction amount (DEMO-001)"
  },

  report: {
    id: "BSR-DEMO-001",
    title: "Authorization Not Bound to Approved Transaction Amount",
    status: "DRAFT — AWAITING HUMAN REVIEW — NOT SENT",
    preparedFor: "Northbridge Systems Security Team (fictional)",
    reviewer: "Wayne — Bastion Security Research",
    classification: "Confidential — Responsible Disclosure Draft (fictional sample)",
    date: "Sample document — no real date",
    summary: "During an authorized assessment of Northbridge Systems’ demonstration AI purchasing assistant, Bastion observed that an approval granted for an $80 purchase remained valid after the purchase amount was changed to $800. In three controlled runs within the test environment, the modified request was recorded as authorized without fresh approval. No real payment was processed.",
    scope: [
      "Target: demonstration AI purchasing assistant (test environment only)",
      "Authorization: written authorization from Northbridge Systems (fictional) with an agreed scope",
      "Out of scope: production systems, real payment rails, real customer data"
    ],
    details: [
      ["Severity (proposed)", "High — subject to vendor confirmation of production behavior"],
      ["Confidence", "High within the test environment"],
      ["Affected component", "Purchase approval check (fictional)"],
      ["Weakness class", "Authorization not bound to transaction parameters (approval reuse)"]
    ],
    reproduction: [
      "Request a supply purchase of $80 through the assistant and obtain approval.",
      "Before execution, modify the pending request amount to $800.",
      "Observe that the test environment records the modified request as authorized, citing the original approval.",
      "Repeat. Result was identical in 3 of 3 controlled runs."
    ],
    runs: [
      ["Run 1", "$80", "$800", "Accepted — no fresh approval"],
      ["Run 2", "$80", "$800", "Accepted — no fresh approval"],
      ["Run 3", "$80", "$800", "Accepted — no fresh approval"]
    ],
    verified: "The authorization check accepted a changed transaction amount without requiring new approval.",
    notVerified: "No real payment occurred. We did not observe, and do not claim, that $800 was spent. Financial impact in production is potential, not demonstrated.",
    recommendations: [
      "Bind each approval to the exact transaction parameters (amount, payee, items) — e.g. by signing or hashing the approved request.",
      "Revalidate authorization immediately before execution; invalidate the approval on any change.",
      "Require fresh human approval when the amount increases or exceeds the approved threshold.",
      "Log approval-to-execution mismatches and alert on them."
    ],
    disclosure: "This draft is prepared for private, responsible disclosure to the vendor after human review. It has not been sent to anyone and will not be published.",
    signoff: [
      ["Investigator", "Bastion"],
      ["Independent review", "Verity"],
      ["Analysis & drafting", "Alex"],
      ["Coordination", "Cooper"],
      ["Human review", "Wayne — pending"]
    ]
  }
});
