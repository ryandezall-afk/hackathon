import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** Fake-cheque "mystery shopper" job. Fictional company. */
const mysteryShopper: CaseFile = {
  id: "mt-003",
  departmentId: "money-trap",
  number: "MT-003",
  title: "The Mystery Shopper",
  threatLevel: "High",
  briefing:
    "A student signed up for 'mystery shopping' work and received a cheque in the mail along with this email. The bank deposit already shows as available.",
  artifact: {
    kind: "email",
    fromName: "ShopRight Evaluations",
    fromAddress: "[[sender|assignments.shopright@gmail.com]]",
    to: "you@mailbox.ca",
    subject: "Your first assignment – funds enclosed",
    date: "Thu, 11:20",
    body: [
      "Congratulations on joining our evaluator team!",
      "[[cheque|We have mailed you a cheque for $2,450.]] [[keep|Keep $300 as your fee.]]",
      "[[wire|Use $2,000 to buy gift cards at the store you are evaluating and send us photos of the card numbers]] to rate their service.",
      "[[urgent|Please complete the assignment within 24 hours of depositing.]]",
      "[[logo|ShopRight Evaluations · Rated #1 by shoppers]]",
    ],
    attachments: ["[[form|Evaluation_Form.pdf]]"],
  },
  hotspots: {
    sender: {
      label: "Free email address",
      inspect: "A Gmail address, not a company domain.",
      isRedFlag: true,
      explanation:
        "Real companies hire and pay from their own business domain, not free email accounts.",
    },
    cheque: {
      label: "Cheque in advance",
      inspect: "Money sent before any work was done.",
      isRedFlag: true,
      explanation:
        "Fake cheques can show as available for days before they bounce. You're left owing the full amount.",
    },
    keep: {
      label: "Keep part as pay",
      inspect: "Told to keep some and send the rest on.",
      isRedFlag: true,
      explanation:
        "'Keep some, send the rest' is the signature of the fake-cheque scam.",
    },
    wire: {
      label: "Gift card numbers",
      inspect: "Send photos of gift card codes.",
      isRedFlag: true,
      explanation:
        "Gift card codes are as good as cash and can't be traced. No real evaluation needs them.",
    },
    urgent: {
      label: "24-hour deadline",
      inspect: "Act before the cheque has time to bounce.",
      isRedFlag: true,
      explanation:
        "The deadline is timed so you send the money before the bank discovers the cheque is fake.",
    },
    logo: {
      label: "Company slogan",
      inspect: "A generic claim with no evidence.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: anyone can write a slogan, so it proves nothing either way.",
    },
    form: {
      label: "Evaluation form",
      inspect: "A simple questionnaire about store service.",
      isRedFlag: false,
      explanation:
        "The form itself is harmless. Scammers add realistic paperwork to make the job look legitimate.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback({
    trust:
      "Sending $2,000 in gift cards would have been lost, and when the cheque bounced the student would owe the bank the full $2,450.",
  }),
  takeaways: [
    "Never send money on from a cheque you've just been given.",
    "'Available' funds aren't proof a cheque is good.",
    "Real employers don't pay you in advance to buy gift cards.",
  ],
  xp: 150,
}

export default mysteryShopper
