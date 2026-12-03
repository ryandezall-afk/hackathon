import type { Case } from "@/types/investigation.ts"

/**
 * Level 1 (Basic): The Parcel Fee.
 * A text claims a package is delayed and asks for a small fee through a link.
 * Lesson: spot suspicious links, unexpected fees and pressure to act quickly.
 *
 * Fictional scenario. "SwiftShip" is a made-up courier.
 */
const parcelFee: Case = {
  id: "case-001",
  title: "The Parcel Fee",
  department: "digital-deception",
  difficulty: "beginner",
  type: "sms",
  briefing:
    "A citizen forwarded this text to SCI. They are expecting a delivery this week and want to know if they should pay the fee.",
  content: {
    senderName: "Unknown number",
    senderHandle: "+1 (604) 555-0187",
    timestamp: "Today, 7:42 AM",
    body: "SwiftShip: Your parcel #SS48213-CA is on hold due to an unpaid redelivery fee of $1.99. Pay within 12 hours or your parcel will be returned to sender: swiftship-parcel-help.com/pay",
    links: [
      {
        id: "pay-link",
        displayText: "swiftship-parcel-help.com/pay",
        actualUrl: "http://swiftship-parcel-help.com/pay",
      },
    ],
  },
  evidence: [
    {
      id: "e-link",
      targetField: "ctaLink",
      label: "Payment link",
      inspectionNote:
        "The domain is swiftship-parcel-help.com. SwiftShip's real website is swiftship.ca.",
      isRedFlag: true,
      explanation:
        "Scammers register look-alike domains. Never pay through a link in a text; open the courier's app or type its address yourself.",
    },
    {
      id: "e-fee",
      targetField: "body-fee",
      label: "Unexpected fee",
      inspectionNote:
        "The citizen already paid for shipping. Nobody mentioned a redelivery fee before.",
      isRedFlag: true,
      explanation:
        "A small, unexpected fee is a classic hook: it feels too small to question, but the real goal is your card details.",
    },
    {
      id: "e-deadline",
      targetField: "body-deadline",
      label: "12-hour deadline",
      inspectionNote: '"Pay within 12 hours or your parcel will be returned."',
      isRedFlag: true,
      explanation:
        "Pressure to act quickly is meant to stop you from checking. Real couriers give you time and other options.",
    },
    {
      id: "e-sender",
      targetField: "senderHandle",
      label: "Sender number",
      inspectionNote:
        "A regular 10-digit mobile number, not a business short code or a known contact.",
      isRedFlag: true,
      explanation:
        "Bulk scam texts often come from ordinary phone numbers. A company name in the message proves nothing.",
    },
    {
      id: "e-tracking",
      targetField: "body-tracking",
      label: "Tracking number",
      inspectionNote: "#SS48213-CA looks like a normal tracking number.",
      isRedFlag: false,
      explanation:
        "A realistic-looking tracking number is not proof either way: scammers copy real formats. Check it in the official app.",
    },
    {
      id: "e-expecting",
      targetField: "briefing",
      label: "Citizen is expecting a parcel",
      inspectionNote: "The citizen really did order something this week.",
      isRedFlag: false,
      explanation:
        "This isn't a red flag in the message. Scammers send these texts to everyone, knowing many people are expecting a delivery.",
    },
  ],
  correctDecision: "report",
  decisionExplanation:
    "This is a delivery-fee scam. Don't tap the link: report the text as spam and delete it, then check the parcel in the courier's official app or website.",
  baseXp: 100,
}

export default parcelFee
