import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** CEO impersonation ("boss scam"). Fictional company. */
const ceoRequest: CaseFile = {
  id: "md-002",
  departmentId: "master-deception",
  number: "MD-002",
  title: "The CEO Request",
  threatLevel: "High",
  briefing:
    "An office assistant received this email that appears to come from the company's CEO. The CEO really is at a conference this week.",
  artifact: {
    kind: "email",
    fromName: "Michael Grant (CEO)",
    fromAddress: "[[sender|michael.grant@northwind-co.com]]",
    to: "assistant@northwindco.ca",
    subject: "[[subject|Quick favour – confidential]]",
    date: "Tue, 10:05",
    body: [
      "Hi,",
      "[[context|I'm in meetings at the conference all day.]] [[gift|I need you to buy 8 x $250 Apple gift cards for client thank-you gifts.]]",
      "[[secret|Keep this between us, it's a surprise.]] [[codes|Scratch the backs and email me photos of the codes.]]",
      "[[reimburse|I'll reimburse you personally this afternoon.]]",
      "[[signature|Sent from my iPhone]]",
    ],
  },
  hotspots: {
    sender: {
      label: "Sender domain",
      inspect:
        "Domain: northwind-co.com\nThe company's real domain is northwindco.ca.",
      isRedFlag: true,
      explanation:
        "A hyphen and a different ending: look-alike domains are how impersonators pass as executives.",
    },
    subject: {
      label: "'Confidential' favour",
      inspect: "Marked urgent and confidential.",
      isRedFlag: true,
      explanation:
        "Secrecy and urgency in a request from the boss are classic pressure tactics.",
    },
    context: {
      label: "CEO at a conference",
      inspect: "Matches the CEO's real schedule.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: scammers study public calendars and social posts to time their message.",
    },
    gift: {
      label: "Gift card purchase",
      inspect: "$2,000 in gift cards.",
      isRedFlag: true,
      explanation:
        "Executives don't ask staff to buy gift cards by email. It's the most common payout in boss scams.",
    },
    secret: {
      label: "Keep it quiet",
      inspect: "Asks not to tell anyone.",
      isRedFlag: true,
      explanation:
        "Secrecy stops you from checking with a colleague who would spot the scam.",
    },
    codes: {
      label: "Send the codes",
      inspect: "Photos of the card codes by email.",
      isRedFlag: true,
      explanation:
        "Once the codes are sent, the money is gone and can't be recovered.",
    },
    reimburse: {
      label: "Personal reimbursement",
      inspect: "Outside normal company purchasing.",
      isRedFlag: true,
      explanation:
        "Bypassing normal purchasing and expense rules is a warning sign in any workplace request.",
    },
    signature: {
      label: "Mobile signature",
      inspect: "'Sent from my iPhone'.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: it's common, but scammers add it to excuse short, unusual messages.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback({
    investigate:
      "Checking with the CEO through a known channel is good practice. With a look-alike domain, though, this is clearly fraud: report it to IT and security.",
  }),
  takeaways: [
    "Check the sender's domain, even when the name looks right.",
    "Gift card requests from a 'boss' are almost always scams.",
    "Verify unusual requests through a known channel, never by replying.",
  ],
  xp: 170,
}

export default ceoRequest
