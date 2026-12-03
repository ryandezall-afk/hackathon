import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "./feedback.ts"

/** Level 4 (Hard). Fictional company and app. */
const taskJob: CaseFile = {
  id: "mt-001",
  departmentId: "money-trap",
  number: "MT-001",
  title: "The Fake Task Job",
  threatLevel: "High",
  briefing:
    "A job seeker was contacted about easy remote work. They've done a few 'tasks' and now can't withdraw their earnings. Review the chat.",
  artifact: {
    kind: "chat",
    platform: "WhatsApp",
    contact: "[[recruiter|Jessica · BrightRank Media HR]]",
    contactMeta: "[[contact|+44 7700 900412 · Not in contacts]]",
    messages: [
      {
        from: "them",
        text: "Hi! [[unsolicited|We found your profile and think you'd be perfect for a flexible remote role.]]",
        time: "12:01",
      },
      {
        from: "them",
        text: "[[pay|You rate apps online and earn $300–$800 a day. No experience needed!]]",
        time: "12:02",
      },
      {
        from: "me",
        text: "I finished the training tasks. How do I withdraw the $420 in my account?",
        time: "16:30",
      },
      {
        from: "them",
        text: "[[deposit|Your account is in a 'combination task'. To unlock it and withdraw, top up $250 in USDT first.]]",
        time: "16:34",
      },
      {
        from: "them",
        text: "[[urgent|Please complete it within 2 hours or your earnings will be frozen.]]",
        time: "16:35",
      },
      {
        from: "them",
        text: "[[friendly|Don't worry, everyone on the team did this at the start 😊]]",
        time: "16:35",
      },
    ],
  },
  hotspots: {
    recruiter: {
      label: "Recruiter name",
      inspect: "A first name and a company name in the chat profile.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: anyone can type a name and company into a profile. It just doesn't prove anything.",
    },
    contact: {
      label: "Foreign number",
      inspect: "An overseas number on a messaging app, not a company email.",
      isRedFlag: true,
      explanation:
        "Real employers hire through official channels, not by messaging strangers from personal numbers.",
    },
    unsolicited: {
      label: "Unsolicited offer",
      inspect: "The job seeker never applied.",
      isRedFlag: true,
      explanation:
        "A job offer you never applied for is a common opening for task scams.",
    },
    pay: {
      label: "Easy money",
      inspect: "Hundreds of dollars a day for rating apps.",
      isRedFlag: true,
      explanation: "Pay far above the work involved is too good to be true.",
    },
    deposit: {
      label: "Pay to withdraw",
      inspect: "Must send money in crypto to unlock 'earnings'.",
      isRedFlag: true,
      explanation:
        "A real job never asks you to pay to get your wages. The 'earnings' only exist on a fake dashboard.",
    },
    urgent: {
      label: "Frozen earnings threat",
      inspect: "A two-hour deadline.",
      isRedFlag: true,
      explanation: "Deadlines stop you from asking someone for advice.",
    },
    friendly: {
      label: "'Everyone does it'",
      inspect: "Reassurance that the deposit is normal.",
      isRedFlag: true,
      explanation:
        "Normalising an unusual payment is a manipulation tactic. Each deposit is followed by a bigger one.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback({
    trust:
      "Paying the 'top-up' would have lost the money, and the scammers would have asked for more.",
  }),
  takeaways: [
    "No real job asks you to pay to unlock your wages.",
    "Be wary of job offers you didn't apply for, especially by text or chat app.",
    "Never move money or crypto for people you've only met online.",
  ],
  xp: 140,
}

export default taskJob
