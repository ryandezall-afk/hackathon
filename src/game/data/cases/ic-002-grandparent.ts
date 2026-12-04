import type { CaseFile } from "../../model.ts"

/** The "grandparent in distress" scam. Correct verdict: verify. Fictional. */
const grandparent: CaseFile = {
  id: "ic-002",
  departmentId: "identity-crisis",
  number: "IC-002",
  title: "The Grandparent Imposter",
  threatLevel: "Critical",
  briefing:
    "An elderly citizen received these messages late at night. They're frightened and ready to go to the bank. Review the thread before they do.",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[number|+1 (437) 555-0168]]",
    contactMeta: "Unknown number · Not in contacts",
    messages: [
      {
        from: "them",
        text: "[[intro|Grandma it's me. I'm in trouble, please don't be mad]]",
        time: "23:14",
      },
      {
        from: "them",
        text: "[[story|I was in a car accident and the police arrested me.]] [[lawyer|My lawyer says I need $3,000 for bail tonight.]]",
        time: "23:15",
      },
      {
        from: "them",
        text: "[[secret|Please don't tell Mom and Dad, they'll be so upset.]]",
        time: "23:15",
      },
      {
        from: "them",
        text: "[[payment|The lawyer can send a courier to pick up the cash, or you can buy gift cards.]]",
        time: "23:16",
      },
      {
        from: "them",
        text: "[[voice|My nose is broken so I sound weird on the phone, text is easier]]",
        time: "23:17",
      },
    ],
  },
  hotspots: {
    number: {
      label: "Unknown number",
      inspect: "Not the grandson's number.",
      isRedFlag: true,
      explanation:
        "A relative in trouble writing from a number you don't know is the opening of this scam.",
    },
    intro: {
      label: "No name",
      inspect: "Says 'it's me' but never gives a name.",
      isRedFlag: true,
      explanation:
        "Scammers wait for you to supply the name. Ask a question only your relative would know.",
    },
    story: {
      label: "Accident and arrest",
      inspect: "A frightening emergency.",
      isRedFlag: true,
      explanation:
        "A crisis story is built to create panic so you act before you think.",
    },
    lawyer: {
      label: "Bail money tonight",
      inspect: "Cash needed urgently.",
      isRedFlag: true,
      explanation:
        "Urgent requests for bail or legal fees are a classic sign. Courts and lawyers don't collect bail like this.",
    },
    secret: {
      label: "Keep it secret",
      inspect: "Asks not to tell the parents.",
      isRedFlag: true,
      explanation:
        "Secrecy stops you from making the one call that would expose the scam.",
    },
    payment: {
      label: "Courier or gift cards",
      inspect: "Cash pickup at the door, or gift cards.",
      isRedFlag: true,
      explanation:
        "No legitimate lawyer or court sends a courier for cash or accepts gift cards.",
    },
    voice: {
      label: "Excuse for a strange voice",
      inspect: "Explains why a call would sound wrong.",
      isRedFlag: true,
      explanation:
        "An excuse prepared in advance to stop you from recognising that it's not them.",
    },
  },
  correctDecision: "investigate",
  decisionFeedback: {
    trust:
      "Paying would have lost $3,000, and scammers often come back asking for more 'fees'.",
    investigate:
      "Correct. Hang up and call the grandson or his parents on a number you already know. One call ends the panic and exposes the scam.",
    ignore:
      "Ignoring it is safe, but a frightened grandparent needs certainty. Calling the family on a known number settles it.",
    report:
      "Reporting matters, but first verify through family on a known number. That both reassures the grandparent and confirms the scam.",
  },
  takeaways: [
    "Verify independently: call the family member on a number you already know.",
    "Agree on a family password for emergencies.",
    "Courts and lawyers never collect bail by courier or gift card.",
  ],
  xp: 140,
}

export default grandparent
