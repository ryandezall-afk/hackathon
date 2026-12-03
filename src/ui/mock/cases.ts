import type { CaseFile, Decision } from "../model.ts"

/*
 * PLACEHOLDER CONTENT — owned by Developers 3 and 4.
 * Three mock cases so each evidence viewer (email, listing, chat) can be
 * previewed. Replace with the real case system; the UI only needs the
 * CaseFile shape from src/ui/model.ts. Everything here is fictional.
 */

const feedback = (
  over: Partial<Record<Decision, string>>,
): Record<Decision, string> => ({
  trust:
    "Trusting this message would have put you at risk. Never act on a message that shows these warning signs.",
  investigate:
    "Verifying is never wrong, but with this many red flags the safest move was to report it.",
  ignore:
    "Ignoring keeps you safe, but reporting helps protect others from the same scam.",
  report:
    "Correct. Reporting the scam protects you and helps stop it reaching others.",
  ...over,
})

export const CASES: CaseFile[] = [
  {
    id: "dd-001",
    departmentId: "digital-deception",
    number: "DD-001",
    title: "Parcel on Hold",
    threatLevel: "Moderate",
    briefing:
      "A citizen forwarded this delivery notice. They are expecting a package and almost paid the fee. Examine the email and decide how to respond.",
    artifact: {
      kind: "email",
      fromName: "SwiftParcel Canada",
      fromAddress: "[[sender|notice@swiftparce1-delivery.co]]",
      to: "[[greeting-to|undisclosed-recipients]]",
      subject: "[[subject|ACTION REQUIRED: Your parcel is on hold!!]]",
      date: "Tue, 14:02",
      body: [
        "[[greeting|Dear Customer,]]",
        "We attempted to deliver your parcel today but the address was incomplete. Your package is now held at our depot.",
        "To schedule redelivery, a [[fee|$2.99 redelivery fee]] must be paid. [[deadline|Unpaid parcels will be returned to sender in 24 hours.]]",
        "[[link|Pay and reschedule delivery →]]",
        "Thank you for choosing SwiftParcel Canada.",
      ],
    },
    hotspots: {
      sender: {
        label: "Sender address",
        inspect:
          "Domain: swiftparce1-delivery.co\nThe official SwiftParcel domain is swiftparcel.ca. This one swaps the letter L for the number 1.",
        isRedFlag: true,
        explanation:
          "Look-alike domain. Scammers register addresses that look like the real company at a glance.",
      },
      "greeting-to": {
        label: "Recipient field",
        inspect:
          "Sent to: undisclosed-recipients\nThe message was sent in bulk, not to you personally.",
        isRedFlag: true,
        explanation:
          "Bulk sending. Real delivery notices are addressed to you and mention your tracking number.",
      },
      subject: {
        label: "Subject line",
        inspect: "All caps and double exclamation marks.",
        isRedFlag: true,
        explanation:
          "Pressure language in the subject line is designed to make you panic and act fast.",
      },
      greeting: {
        label: "Greeting",
        inspect: '"Dear Customer". No name, no tracking number.',
        isRedFlag: true,
        explanation:
          "A generic greeting means the sender doesn't know who you are.",
      },
      fee: {
        label: "Redelivery fee",
        inspect: "A small fee, payable by card through a link.",
        isRedFlag: true,
        explanation:
          "Small fees lower your guard. The real goal is to collect your card details.",
      },
      deadline: {
        label: "24-hour deadline",
        inspect:
          "Threatens to return the parcel if you don't pay within a day.",
        isRedFlag: true,
        explanation:
          "Artificial deadlines are a classic pressure tactic to stop you from checking.",
      },
      link: {
        label: "Payment link",
        inspect:
          "Hover preview: http://swiftparcel-redelivery.payment-portal.xyz/pay\nThe real site is on a different domain, and the link has no HTTPS.",
        isRedFlag: true,
        explanation:
          "The link points somewhere other than the company's real website. Always check where a link goes before clicking.",
      },
    },
    correctDecision: "report",
    decisionFeedback: feedback({}),
    takeaways: [
      "Check the sender's domain letter by letter.",
      "Track parcels by typing the courier's website yourself, not through email links.",
      "Small fees with tight deadlines are a classic phishing combination.",
    ],
    xp: 100,
  },
  {
    id: "mc-001",
    departmentId: "marketplace-crimes",
    number: "MC-001",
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
        inspect:
          "$180 against a typical price of $650, about 72% below market.",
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
        inspect:
          "Asks for $90 up front by e-transfer, which can't be reversed.",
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
    decisionFeedback: feedback({}),
    takeaways: [
      "If the price is far below market, ask yourself why.",
      "Meet in person at a safe-trade location and inspect the item before paying.",
      "Keep all chat and payment on the platform.",
    ],
    xp: 120,
  },
  {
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
        explanation:
          "Avoiding a call keeps you from hearing that it's not them.",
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
  },
]
