import type { CaseFile } from "../../model.ts"

/** Identity Crisis case (from the UI mock). Fictional. The correct response is to verify. */
const newNumber: CaseFile = {
  id: "ic-001",
  departmentId: "identity-crisis",
  number: "IC-001",
  title: "New Number, Who Dis",
  threatLevel: "High",
  briefing:
    "A parent received texts from an unknown number claiming to be their daughter. They're worried and want to help. What should they do?",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[number|+1 (587) 555-0142]]",
    contactMeta: "Unknown number · Not in contacts",
    messages: [
      {
        from: "them",
        text: "[[intro|Hi Mom, it's me! I dropped my phone in the sink, this is my new number]]",
        time: "10:12",
      },
      { from: "them", text: "[[noname|Can you save it? 😊]]", time: "10:12" },
      { from: "me", text: "Oh no! Is that you Emma?", time: "10:20" },
      {
        from: "them",
        text: "[[confirm|Yes it's me Mom!]] I'm in a bit of trouble, [[urgent|I need to pay a bill today and my banking app isn't working on the new phone]]",
        time: "10:21",
      },
      {
        from: "them",
        text: "[[giftcard|Could you buy two $250 gift cards and send me photos of the codes? I'll pay you back tomorrow]]",
        time: "10:21",
      },
      {
        from: "them",
        text: "[[nocall|Can't talk right now, I'm at work. Just text please ❤️]]",
        time: "10:22",
      },
    ],
  },
  hotspots: {
    number: {
      label: "Unknown number",
      inspect: "Not in contacts. No call history.",
      isRedFlag: true,
      explanation:
        "A message from an unknown number claiming to be family is the opening move of this scam.",
    },
    intro: {
      label: "New phone story",
      inspect: "Explains why the number has changed.",
      isRedFlag: true,
      explanation:
        "The 'lost phone' story explains away the unknown number before you can question it.",
    },
    noname: {
      label: "No name used",
      inspect: "Never uses their own name or yours.",
      isRedFlag: true,
      explanation:
        'Scammers avoid names until you give them one, as the parent did with "Emma".',
    },
    confirm: {
      label: "Accepted the name",
      inspect: "Agreed to the name the parent suggested.",
      isRedFlag: true,
      explanation:
        "They simply accepted the name they were offered. Ask a question only your relative would know.",
    },
    urgent: {
      label: "Urgent money need",
      inspect: "A bill that must be paid today.",
      isRedFlag: true,
      explanation: "Urgency plus money is the core of almost every scam.",
    },
    giftcard: {
      label: "Gift card request",
      inspect: "Asks for gift card codes sent as photos.",
      isRedFlag: true,
      explanation:
        "Gift cards are untraceable. No real bill is paid with gift card codes.",
    },
    nocall: {
      label: "Refuses to call",
      inspect: "Avoids a voice call.",
      isRedFlag: true,
      explanation: "Avoiding a call keeps you from hearing that it's not them.",
    },
  },
  correctDecision: "investigate",
  decisionFeedback: {
    trust:
      "Sending gift card codes would have lost $500 with no way to get it back.",
    investigate:
      "Correct. Calling Emma on her old number, the one you already know, settles it at once. Verify through a channel you already trust.",
    ignore:
      "Ignoring it is safe, but if Emma really were in trouble you'd want to know. Verify through her known number.",
    report:
      "Reporting is reasonable, but first call Emma on her known number. A family member in trouble deserves a check, and the call will expose the scam.",
  },
  takeaways: [
    "Verify through a channel you already trust: call the person's known number.",
    "Never send gift card codes as payment.",
    "Agree on a family code word for emergencies.",
  ],
  xp: 130,
}

export default newNumber
