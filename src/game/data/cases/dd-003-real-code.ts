import type { CaseFile } from "../../model.ts"

/**
 * A genuine message: the correct verdict is Trust. It has no red flags, so
 * the challenge is not to flag details that check out. Fictional bank.
 */
const realCode: CaseFile = {
  id: "dd-003",
  departmentId: "digital-deception",
  number: "DD-003",
  title: "The Real Sign-in Code",
  threatLevel: "Low",
  briefing:
    "A citizen was signing in to their bank's app a minute ago when this text arrived. After the last two cases they're nervous. Is it safe to use?",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[sender|MAPLEBANK (72663)]]",
    contactMeta: "[[history|Short code · Same thread as previous bank alerts]]",
    messages: [
      {
        from: "them",
        text: "MapleBank: [[code|Your sign-in code is 482913.]] [[expiry|It expires in 10 minutes.]]",
        time: "18:02",
      },
      {
        from: "them",
        text: "[[warning|We will never call or text to ask for this code. Don't share it with anyone.]]",
        time: "18:02",
      },
    ],
  },
  hotspots: {
    sender: {
      label: "Sender",
      inspect: "A 5-digit short code registered to the bank.",
      isRedFlag: false,
      explanation:
        "Banks send one-time codes from registered short codes, and this one matches the bank's earlier alerts.",
    },
    history: {
      label: "Message history",
      inspect: "The same thread holds months of genuine alerts.",
      isRedFlag: false,
      explanation:
        "An unbroken history from the same short code is a good sign, especially since the code was expected.",
    },
    code: {
      label: "Sign-in code",
      inspect: "The citizen asked for this code a moment ago in the app.",
      isRedFlag: false,
      explanation:
        "A code you just asked for, used in the app you opened yourself, is how two-step sign-in is meant to work.",
    },
    expiry: {
      label: "10-minute expiry",
      inspect: "A short expiry time.",
      isRedFlag: false,
      explanation:
        "Not a pressure tactic: one-time codes always expire quickly so they can't be reused.",
    },
    warning: {
      label: "Don't-share warning",
      inspect: "Tells you never to share the code.",
      isRedFlag: false,
      explanation:
        "This is exactly what a genuine code message says. A scam would ask you to send the code to someone.",
    },
  },
  correctDecision: "trust",
  decisionFeedback: {
    trust:
      "Correct. The citizen requested this code themselves, and it came from the bank's usual short code. Using it in the app is safe, as long as they never share it.",
    investigate:
      "Caution is good, but this message was expected and has no warning signs. Not every message is a scam; learning to recognise genuine ones matters too.",
    ignore:
      "Ignoring it just means the citizen can't sign in. Nothing here is suspicious.",
    report:
      "Reporting a genuine message wastes the fraud team's time. This code was requested by the citizen and came from the real bank.",
  },
  takeaways: [
    "A code you just requested, from the usual sender, is normal.",
    "The danger is someone asking you to read the code back to them.",
    "Not every message is a scam: look for evidence, not just fear.",
  ],
  xp: 100,
}

export default realCode
