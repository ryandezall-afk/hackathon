import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** Extra marketplace case (from the UI mock). Fictional. */
const consoleSteal: CaseFile = {
  id: "mc-002",
  departmentId: "marketplace-crimes",
  number: "MC-002",
  title: "Console Steal",
  threatLevel: "High",
  briefing:
    "A buyer found a brand-new game console at a very low price on a local marketplace. The seller wants a deposit before they meet. Investigate the listing and the chat.",
  artifact: {
    kind: "listing",
    platform: "TradeLoop Marketplace",
    title: "Brand new GameStation 6, sealed in box",
    price: "[[price|$180]]",
    marketPrice: "Typical price: $650",
    location: "Calgary, AB",
    seller: "Mike_D_88",
    sellerMeta: "[[account|Joined 3 days ago · 0 reviews]]",
    description: [
      "Got it as a gift, never opened. Need gone ASAP. [[firstcome|First to pay gets it, many people asking!!]]",
      "[[shipping|I'm working out of town so shipping only, no meetups.]]",
    ],
    messages: [
      {
        from: "me",
        text: "Hi! Is this still available? Could we meet at a police station safe-trade spot?",
        time: "18:40",
      },
      {
        from: "them",
        text: "[[nomeet|Sorry I can't meet, out of town for work. I can ship tomorrow.]]",
        time: "18:42",
      },
      {
        from: "them",
        text: "[[deposit|Send $90 deposit by e-transfer to hold it. Other buyers are waiting.]]",
        time: "18:42",
      },
      {
        from: "them",
        text: "[[offsite|Text me on 403-555-0187, I don't check this app much.]]",
        time: "18:43",
      },
    ],
  },
  hotspots: {
    price: {
      label: "Price",
      inspect: "$180 against a typical price of $650, about 72% below market.",
      isRedFlag: true,
      explanation:
        "A price that's too good to be true is the bait. Scammers price low to attract buyers fast.",
    },
    account: {
      label: "Seller account",
      inspect: "Account created 3 days ago. No reviews or past sales.",
      isRedFlag: true,
      explanation:
        "Brand-new accounts with no history are often made just for one scam.",
    },
    firstcome: {
      label: '"Many people asking"',
      inspect: "Claims lots of buyers are interested.",
      isRedFlag: true,
      explanation:
        "Saying other buyers are interested is meant to rush you into paying.",
    },
    shipping: {
      label: "Shipping only",
      inspect: "Refuses any in-person exchange.",
      isRedFlag: true,
      explanation:
        "Refusing to meet means you can't check the item before you pay.",
    },
    nomeet: {
      label: "Declined safe trade",
      inspect: "Turned down a meeting at a public safe-trade spot.",
      isRedFlag: true,
      explanation:
        "Real local sellers are usually happy to meet at a safe-trade spot.",
    },
    deposit: {
      label: "Deposit request",
      inspect: "Asks for $90 up front by e-transfer, which can't be reversed.",
      isRedFlag: true,
      explanation:
        "Up-front deposits by e-transfer, gift card or crypto are rarely recoverable.",
    },
    offsite: {
      label: "Move off-platform",
      inspect: "Wants to continue the conversation by text message.",
      isRedFlag: true,
      explanation:
        "Moving off the platform takes you away from its fraud protection and records.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback(),
  takeaways: [
    "If the price is far below market, ask yourself why.",
    "Meet in person at a safe-trade location and inspect the item before paying.",
    "Keep all chat and payment on the platform.",
  ],
  xp: 120,
}

export default consoleSteal
