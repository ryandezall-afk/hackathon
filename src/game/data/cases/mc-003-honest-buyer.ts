import type { CaseFile } from "../../model.ts"

/** A genuine buyer: the correct verdict is Trust. Fictional platform. */
const honestBuyer: CaseFile = {
  id: "mc-003",
  departmentId: "marketplace-crimes",
  number: "MC-003",
  title: "The Honest Buyer",
  threatLevel: "Low",
  briefing:
    "A citizen is selling their old bike. After being targeted last month, they're suspicious of every buyer. Review this one's messages.",
  artifact: {
    kind: "listing",
    platform: "TradeLoop Marketplace",
    title: "Commuter bike, 21-speed, good condition",
    price: "[[price|$220]]",
    marketPrice: "Typical price: $200–$260",
    location: "Halifax, NS",
    seller: "You",
    sellerMeta: "Your listing · Posted 2 days ago",
    description: ["Serviced in the spring. New tires. Lock included."],
    messages: [
      {
        from: "them",
        text: "Hi! [[questions|Is the frame aluminium? And what size is it?]]",
        time: "14:10",
      },
      {
        from: "me",
        text: "Aluminium, medium frame. Fits about 5'7\" to 5'11\".",
        time: "14:25",
      },
      {
        from: "them",
        text: "[[meet|Great. Could we meet at the police station safe-trade spot on Saturday?]] [[cash|I'll bring cash and test-ride it first if that's ok.]]",
        time: "14:27",
      },
      {
        from: "them",
        text: "[[profile|My profile has my other purchases if you want to check me out.]]",
        time: "14:28",
      },
    ],
  },
  hotspots: {
    price: {
      label: "Asking price",
      inspect: "In line with similar bikes.",
      isRedFlag: false,
      explanation:
        "The buyer isn't offering more than the asking price, so there's no overpayment trick.",
    },
    questions: {
      label: "Specific questions",
      inspect: "Asks about the frame and size.",
      isRedFlag: false,
      explanation:
        "Real buyers ask about the item itself. Scammers rarely care about details.",
    },
    meet: {
      label: "Safe-trade meeting",
      inspect: "Suggests a police-station safe-trade spot.",
      isRedFlag: false,
      explanation:
        "Meeting in a public, monitored place is exactly what safety advice recommends.",
    },
    cash: {
      label: "Cash after a test ride",
      inspect: "Pays in person, after seeing the item.",
      isRedFlag: false,
      explanation:
        "In-person cash payment after inspecting the item can't bounce or be reversed later.",
    },
    profile: {
      label: "Buyer profile",
      inspect: "Account two years old, 14 positive reviews.",
      isRedFlag: false,
      explanation:
        "A long history with real reviews is a good sign, and the buyer offered it openly.",
    },
  },
  correctDecision: "trust",
  decisionFeedback: {
    trust:
      "Correct. Every detail matches safe-trade advice: a public meeting, payment in person after inspection, and a buyer with a real history.",
    investigate:
      "Checking the profile is sensible, but the buyer already offered it and everything checks out. This is a normal, safe sale.",
    ignore:
      "Ignoring a genuine buyer just loses a sale. Nothing here is suspicious.",
    report:
      "Reporting would flag an honest buyer. Learn to recognise what a safe transaction looks like.",
  },
  takeaways: [
    "Safe sales happen in public, monitored places.",
    "In-person payment after inspection protects both sides.",
    "Recognising a genuine buyer is as important as spotting a scammer.",
  ],
  xp: 120,
}

export default honestBuyer
