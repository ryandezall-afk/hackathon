import type { CaseFile } from "../../model.ts"

/**
 * Multi-stage "bank investigator" scam with a spoofed caller ID.
 * Correct verdict: verify through the number on the card. Fictional bank.
 */
const bankInvestigator: CaseFile = {
  id: "md-003",
  departmentId: "master-deception",
  number: "MD-003",
  title: "The Bank Investigator",
  threatLevel: "Critical",
  briefing:
    "A citizen got a call from their bank's real number, followed by these texts. The caller knew their name and the last four digits of their card.",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[callerid|MapleBank Fraud Dept · 1-800-555-0123]]",
    contactMeta: "[[match|Matches the number on the back of the card]]",
    messages: [
      {
        from: "them",
        text: "[[details|Following our call, Ms. Chen: we confirmed suspicious activity on your card ending 4417.]]",
        time: "15:02",
      },
      {
        from: "them",
        text: "[[insider|We believe a bank employee is involved, so don't discuss this with branch staff.]]",
        time: "15:03",
      },
      {
        from: "them",
        text: "[[safe|To protect your savings, transfer them to the secure holding account we set up for you.]]",
        time: "15:03",
      },
      {
        from: "them",
        text: "[[stay|Please stay on the line with Agent Reyes while you complete the transfer.]]",
        time: "15:04",
      },
    ],
  },
  hotspots: {
    callerid: {
      label: "Caller ID",
      inspect: "Shows the bank's name and real number.",
      isRedFlag: false,
      explanation:
        "This is the trap: caller ID can be faked ('spoofed'). Seeing the real number proves nothing.",
    },
    match: {
      label: "Matching number",
      inspect: "Identical to the number on the card.",
      isRedFlag: false,
      explanation:
        "Not proof: the number was spoofed. The safe move is to hang up and call that number yourself.",
    },
    details: {
      label: "Personal details",
      inspect: "Knows the citizen's name and last four card digits.",
      isRedFlag: false,
      explanation:
        "Not proof either: these details leak in data breaches. Knowing them doesn't make the caller genuine.",
    },
    insider: {
      label: "Don't tell the branch",
      inspect: "Claims a bank employee is involved.",
      isRedFlag: true,
      explanation:
        "Telling you not to trust your own bank isolates you from the people who would stop the scam.",
    },
    safe: {
      label: "'Safe account' transfer",
      inspect: "Move savings to a new account.",
      isRedFlag: true,
      explanation:
        "Banks never ask you to move money to a 'safe' or 'holding' account. That account belongs to the scammer.",
    },
    stay: {
      label: "Stay on the line",
      inspect: "Keeps the citizen on the phone during the transfer.",
      isRedFlag: true,
      explanation:
        "Keeping you on the line stops you from calling the real bank or talking to anyone else.",
    },
  },
  correctDecision: "investigate",
  decisionFeedback: {
    trust:
      "Transferring the savings would have sent them straight to the scammer, and such transfers are very hard to recover.",
    investigate:
      "Correct. Hang up, wait a few minutes, then call the number on the back of the card from a different phone, or visit a branch. The real bank will confirm there's no 'safe account'.",
    ignore:
      "Ignoring it leaves the citizen unsure whether their card is really compromised. Verify directly with the bank instead.",
    report:
      "This is fraud, but the citizen first needs to confirm with their real bank by calling the number on the card. The bank's fraud team can then report it.",
  },
  takeaways: [
    "Caller ID can be faked. Hang up and call the number on your card yourself.",
    "Banks never ask you to move money to a 'safe account'.",
    "Anyone who tells you not to trust your own bank is the threat.",
  ],
  xp: 180,
}

export default bankInvestigator
