import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** Level 3 (Intermediate). Fictional listing and platform. */
const rental: CaseFile = {
  id: "mc-001",
  departmentId: "marketplace-crimes",
  number: "MC-001",
  title: "The Too-Good Rental",
  threatLevel: "High",
  briefing:
    "A student found a cheap one-bedroom near campus. The landlord wants a deposit before showing it. Investigate the listing and the chat.",
  artifact: {
    kind: "listing",
    platform: "TradeLoop Rentals",
    title: "Bright 1-bedroom, 5 min from campus, utilities included",
    price: "[[price|$750 / month]]",
    marketPrice: "Similar units nearby: $1,600 / month",
    location: "[[location|Vancouver, BC]]",
    seller: "Landlord_Sarah",
    sellerMeta: "[[account|Joined this week · 0 reviews]]",
    description: [
      "Fully furnished, utilities and Wi-Fi included. [[photos|Photos attached]].",
      "[[abroad|I'm currently working overseas, so I can't show the unit in person.]]",
    ],
    messages: [
      {
        from: "me",
        text: "Hi! Could I come see it this weekend?",
        time: "20:05",
      },
      {
        from: "them",
        text: "[[noviewing|I'm abroad until next month, but I can mail you the keys once the deposit is paid.]]",
        time: "20:11",
      },
      {
        from: "them",
        text: "[[deposit|Please send the first month and deposit ($1,500) by e-transfer today to hold it.]] [[rush|Three other students are interested.]]",
        time: "20:12",
      },
    ],
  },
  hotspots: {
    price: {
      label: "Rent",
      inspect: "$750 against about $1,600 for similar units nearby.",
      isRedFlag: true,
      explanation:
        "A rent far below the area's going rate is the bait in most rental scams.",
    },
    location: {
      label: "Location",
      inspect: "A real neighbourhood near the campus.",
      isRedFlag: false,
      explanation:
        "Not a red flag: scam listings use real places. A real address doesn't mean the landlord is real.",
    },
    account: {
      label: "Landlord account",
      inspect: "Created this week. No reviews or past listings.",
      isRedFlag: true,
      explanation:
        "Brand-new accounts with no history are often made just for one scam.",
    },
    photos: {
      label: "Listing photos",
      inspect:
        "A reverse image search finds the same photos on a hotel website.",
      isRedFlag: true,
      explanation:
        "Scammers copy photos from other listings. A reverse image search can expose them.",
    },
    abroad: {
      label: "Landlord overseas",
      inspect: "Says they can't be there in person.",
      isRedFlag: true,
      explanation:
        "An 'overseas landlord' is a classic excuse for never meeting or showing the unit.",
    },
    noviewing: {
      label: "No viewing",
      inspect: "Offers to mail keys instead of showing the unit.",
      isRedFlag: true,
      explanation:
        "Never pay for a rental you haven't seen with someone you haven't verified.",
    },
    deposit: {
      label: "Deposit up front",
      inspect: "$1,500 by e-transfer before any viewing or lease.",
      isRedFlag: true,
      explanation:
        "E-transfers usually can't be reversed. Pay only after viewing the unit and signing a lease.",
    },
    rush: {
      label: "Other students interested",
      inspect: "Claims others are about to take it.",
      isRedFlag: true,
      explanation: "Competition pressure is meant to rush you into paying.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback(),
  takeaways: [
    "Verify the listing and the landlord before sending any money.",
    "Never pay a deposit for a place you haven't seen in person.",
    "Rent far below market is a warning sign, not a lucky find.",
  ],
  xp: 120,
}

export default rental
