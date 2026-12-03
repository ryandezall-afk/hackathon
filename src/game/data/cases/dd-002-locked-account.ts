import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** Level 2 (Easy). Fictional: "Northline" is a made-up streaming service. */
const lockedAccount: CaseFile = {
  id: "dd-002",
  departmentId: "digital-deception",
  number: "DD-002",
  title: "The Locked Account",
  threatLevel: "High",
  briefing:
    "A citizen got this email about their streaming account. They do have a Northline subscription. Should they sign in?",
  artifact: {
    kind: "email",
    fromName: "Northline Support",
    fromAddress: "[[sender|security@northline-accounts-verify.com]]",
    to: "[[to|you@mailbox.ca]]",
    subject: "[[subject|Your account will be closed in 48 hours]]",
    date: "Mon, 09:15",
    body: [
      "[[greeting|Dear Valued Member,]]",
      "We detected unusual sign-in activity and have temporarily locked your account. [[threat|If you do not verify your identity within 48 hours, your account and saved history will be permanently deleted.]]",
      "[[link|Sign in to verify your account →]]",
      "[[logo|© Northline Media Inc. All rights reserved.]]",
    ],
  },
  hotspots: {
    sender: {
      label: "Sender address",
      inspect:
        "Domain: northline-accounts-verify.com\nNorthline's emails come from northline.com.",
      isRedFlag: true,
      explanation:
        "Extra words like 'accounts-verify' added to a brand name are a common look-alike domain trick.",
    },
    to: {
      label: "Recipient",
      inspect: "Sent to the citizen's real address.",
      isRedFlag: false,
      explanation:
        "Not a red flag: scam lists often contain real addresses. Being addressed correctly doesn't make a message genuine.",
    },
    subject: {
      label: "Subject line",
      inspect: "A countdown to closing your account.",
      isRedFlag: true,
      explanation:
        "Threatening subject lines are designed to make you panic before you think.",
    },
    greeting: {
      label: "Greeting",
      inspect: '"Dear Valued Member". No name.',
      isRedFlag: true,
      explanation:
        "Services you pay for know your name. A generic greeting suggests a mass mailing.",
    },
    threat: {
      label: "Deletion threat",
      inspect: "Verify within 48 hours or lose everything.",
      isRedFlag: true,
      explanation:
        "Threats of permanent loss plus a deadline are pressure tactics, not normal security practice.",
    },
    link: {
      label: "Sign-in link",
      inspect:
        "Hover preview: http://northline-login.account-secure.co/verify\nNot northline.com, and no HTTPS.",
      isRedFlag: true,
      explanation:
        "The link leads to a fake sign-in page that steals your password. Go to the service's official site or app directly instead.",
    },
    logo: {
      label: "Copyright footer",
      inspect: "Looks just like Northline's real footer.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: logos and footers are easy to copy, so they prove nothing either way.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback({
    investigate:
      "Checking is good instinct, and the safe way is to open the Northline app yourself. But with this many red flags, reporting the email is the best response.",
  }),
  takeaways: [
    "Check the sender's domain, and where a link really goes, before clicking.",
    "Go to the service's official site or app directly instead of using email links.",
    "Real companies don't threaten to delete your account within hours.",
  ],
  xp: 110,
}

export default lockedAccount
