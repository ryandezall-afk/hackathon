import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** Level 1 (Basic). Fictional: "SwiftShip" is a made-up courier. */
const parcelFee: CaseFile = {
  id: "dd-001",
  departmentId: "digital-deception",
  number: "DD-001",
  title: "The Parcel Fee",
  threatLevel: "Moderate",
  briefing:
    "A citizen forwarded this text. They're expecting a delivery this week and want to know if they should pay the fee.",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[sender|+1 (604) 555-0187]]",
    contactMeta: "Unknown number · Not in contacts",
    messages: [
      {
        from: "them",
        text: "SwiftShip: Your parcel [[tracking|#SS48213-CA]] is on hold due to an [[fee|unpaid redelivery fee of $1.99]].",
        time: "07:42",
      },
      {
        from: "them",
        text: "[[deadline|Pay within 12 hours or your parcel will be returned to sender]]: [[link|swiftship-parcel-help.com/pay]]",
        time: "07:42",
      },
    ],
  },
  hotspots: {
    sender: {
      label: "Sender number",
      inspect:
        "A regular 10-digit mobile number, not a business short code or a saved contact.",
      isRedFlag: true,
      explanation:
        "Bulk scam texts often come from ordinary phone numbers. A company name in the message proves nothing.",
    },
    tracking: {
      label: "Tracking number",
      inspect: "#SS48213-CA looks like a normal tracking number.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: scammers copy real formats, so a realistic number proves nothing either way. Check it in the official app.",
    },
    fee: {
      label: "Unexpected fee",
      inspect:
        "The citizen already paid for shipping. Nobody mentioned a redelivery fee before.",
      isRedFlag: true,
      explanation:
        "A small, unexpected fee is a classic hook: it feels too small to question, but the real goal is your card details.",
    },
    deadline: {
      label: "12-hour deadline",
      inspect: "Threatens to send the parcel back unless you pay today.",
      isRedFlag: true,
      explanation:
        "Pressure to act quickly is meant to stop you from checking. Real couriers give you time and other options.",
    },
    link: {
      label: "Payment link",
      inspect:
        "Domain: swiftship-parcel-help.com\nSwiftShip's real website is swiftship.ca.",
      isRedFlag: true,
      explanation:
        "Scammers register look-alike domains. Never pay through a link in a text; open the courier's app or type its address yourself.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback(),
  takeaways: [
    "Don't tap payment links in unexpected texts.",
    "Check a delivery in the courier's official app or website, typed in yourself.",
    "Small fees with tight deadlines are a classic scam combination.",
  ],
  xp: 100,
}

export default parcelFee
