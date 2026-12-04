import type { CaseFile } from "../../model.ts"

/**
 * A "wrong number" opener, often the start of a long-con investment or
 * romance scam. Correct verdict: ignore (don't engage). Fictional.
 */
const wrongNumber: CaseFile = {
  id: "ic-003",
  departmentId: "identity-crisis",
  number: "IC-003",
  title: "The Wrong Number",
  threatLevel: "Moderate",
  briefing:
    "A citizen got these friendly texts from a stranger who seems to have the wrong number. They want to be polite and reply. Should they?",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[number|+1 (213) 555-0199]]",
    contactMeta: "[[region|Unknown number · US area code]]",
    messages: [
      {
        from: "them",
        text: "[[opener|Hi Sarah, is this still your number? Are we still on for dinner Friday?]]",
        time: "09:47",
      },
      {
        from: "them",
        text: "[[apology|Oh sorry, wrong number! You seem nice though.]] [[photo|Here's my dog, by the way 🐶]]",
        time: "09:52",
      },
      {
        from: "them",
        text: "[[pivot|I'm Lina, I work in crypto trading. Where are you from? Maybe we can be friends 😊]]",
        time: "09:53",
      },
      {
        from: "them",
        text: "[[time|Sorry for texting so early!]]",
        time: "09:53",
      },
    ],
  },
  hotspots: {
    number: {
      label: "Unknown number",
      inspect: "Not in contacts.",
      isRedFlag: true,
      explanation:
        "Unsolicited messages from unknown numbers are how these long cons begin.",
    },
    region: {
      label: "Out-of-area code",
      inspect: "An area code from another country.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: plenty of genuine numbers come from elsewhere. It's the pattern that matters.",
    },
    opener: {
      label: "'Wrong number' opener",
      inspect: "Addressed to someone else by first name.",
      isRedFlag: true,
      explanation:
        "The 'wrong number' message is a deliberate opener, sent to thousands of numbers to see who replies.",
    },
    apology: {
      label: "Keeps chatting",
      inspect: "Apologises but continues the conversation.",
      isRedFlag: true,
      explanation:
        "Someone who really texted the wrong number apologises and stops. Continuing is the hook.",
    },
    photo: {
      label: "Friendly photo",
      inspect: "Shares a cute photo to build rapport.",
      isRedFlag: true,
      explanation:
        "Building warmth early is how scammers earn trust before the money talk begins.",
    },
    pivot: {
      label: "Crypto job mention",
      inspect: "Brings up crypto trading unprompted.",
      isRedFlag: true,
      explanation:
        "Mentioning investing early sets up the later pitch to 'teach you to trade'.",
    },
    time: {
      label: "Apology for the hour",
      inspect: "A polite apology.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: politeness proves nothing either way.",
    },
  },
  correctDecision: "ignore",
  decisionFeedback: {
    trust:
      "Replying invites a long con that usually ends with a fake investment platform. Don't engage with unknown 'wrong number' texts.",
    investigate:
      "There's nobody real to verify here. The safest move is simply not to engage.",
    ignore:
      "Correct. Don't reply, block the number and delete the thread. Not engaging is the strongest defence against this opener.",
    report:
      "Reporting the number as spam is fine too, but the key is not to reply. Ignoring and blocking it was the best response.",
  },
  takeaways: [
    "Don't reply to 'wrong number' texts from strangers.",
    "A stranger who quickly brings up investing is a warning sign.",
    "Block and delete: not engaging is a complete defence.",
  ],
  xp: 130,
}

export default wrongNumber
