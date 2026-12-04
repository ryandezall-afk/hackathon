import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** The investment trap from the design document. Fictional platform. */
const investment: CaseFile = {
  id: "mt-002",
  departmentId: "money-trap",
  number: "MT-002",
  title: "The Investment Trap",
  threatLevel: "Critical",
  briefing:
    "A citizen met someone on social media who has been 'mentoring' them in crypto. Their dashboard shows huge gains. Review the latest messages.",
  artifact: {
    kind: "chat",
    platform: "Instagram DM",
    contact: "[[profile|alex.wealthcoach]]",
    contactMeta: "[[followers|Verified-style badge in bio · 48.2K followers]]",
    messages: [
      {
        from: "them",
        text: "[[returns|Our platform guarantees 30% a month. Zero risk, I personally make sure of it.]]",
        time: "20:30",
      },
      {
        from: "them",
        text: "[[platform|Just deposit on QuantaFX-Pro.net and follow my signals.]]",
        time: "20:31",
      },
      {
        from: "me",
        text: "My balance shows $9,400! Can I withdraw some?",
        time: "21:05",
      },
      {
        from: "them",
        text: "[[fee|To withdraw you first pay the 20% tax and unlock fee, $1,880 in USDT.]]",
        time: "21:07",
      },
      {
        from: "them",
        text: "[[window|This bonus window closes at midnight, don't lose your profits!]]",
        time: "21:07",
      },
    ],
  },
  hotspots: {
    profile: {
      label: "Wealth coach profile",
      inspect: "A polished profile full of luxury photos.",
      isRedFlag: true,
      explanation:
        "Fake 'mentors' use lifestyle photos to look successful. Real advisers are registered and don't recruit through DMs.",
    },
    followers: {
      label: "Follower count",
      inspect: "Many followers and a badge-like emoji in the bio.",
      isRedFlag: false,
      explanation:
        "Not proof either way: followers can be bought and badge emojis can be typed into any bio.",
    },
    returns: {
      label: "Guaranteed returns",
      inspect: "30% a month, 'zero risk'.",
      isRedFlag: true,
      explanation:
        "No legitimate investment guarantees high returns with no risk. This is the clearest sign of investment fraud.",
    },
    platform: {
      label: "Unknown platform",
      inspect: "Not found in any securities regulator's registry search.",
      isRedFlag: true,
      explanation:
        "Fraudulent platforms show fake balances. Check that a firm is registered before investing.",
    },
    fee: {
      label: "Fee to withdraw",
      inspect: "Pay a 'tax' in crypto before withdrawing.",
      isRedFlag: true,
      explanation:
        "Being asked to pay to get your own money out is a sure sign the money is already gone.",
    },
    window: {
      label: "Midnight deadline",
      inspect: "A deadline to pay.",
      isRedFlag: true,
      explanation:
        "Deadlines stop you from asking anyone for a second opinion.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback({
    trust:
      "Paying the 'unlock fee' would have lost another $1,880. The balance on the dashboard was never real.",
  }),
  takeaways: [
    "Guaranteed high returns with no risk don't exist.",
    "Check that an investment firm is registered before sending money.",
    "Paying a fee to withdraw your money means it's already gone.",
  ],
  xp: 150,
}

export default investment
