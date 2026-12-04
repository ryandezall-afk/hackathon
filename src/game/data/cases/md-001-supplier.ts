import type { CaseFile } from "../../model.ts"

/** Level 5 (Expert). Fictional companies. The correct response is to verify. */
const supplier: CaseFile = {
  id: "md-001",
  departmentId: "master-deception",
  number: "MD-001",
  title: "The Compromised Supplier",
  threatLevel: "Critical",
  briefing:
    "A small business's bookkeeper got this email from a supplier they've paid for years. A $14,800 invoice is due Friday. What should they do?",
  artifact: {
    kind: "email",
    fromName: "Dana Whitfield · Harbour Packaging",
    fromAddress: "[[sender|dana.whitfield@harbourpackaging.ca]]",
    to: "accounts@yourbusiness.ca",
    subject: "[[subject|RE: Invoice #4471 – updated payment details]]",
    date: "Wed, 16:48",
    body: [
      "Hi Sam,",
      "[[thread|Following up on invoice #4471 for the May order.]] [[newbank|Our bank account has changed. Please send this and future payments to the new account below.]]",
      "[[details|New account: First Coastal Bank, transit 01234, account 8899002]]",
      "[[urgent|We need this processed before Friday or the next shipment will be held.]] [[nocall|I'm travelling this week, so email is best.]]",
      "Thanks, Dana",
    ],
    attachments: ["[[invoice|Invoice_4471_updated.pdf]]"],
  },
  hotspots: {
    sender: {
      label: "Sender address",
      inspect:
        "The exact address Dana has always used. The supplier's mailbox may have been hacked.",
      isRedFlag: false,
      explanation:
        "This is what makes the scam hard: a real, familiar address. A trusted sender doesn't make a payment change safe if the account has been compromised.",
    },
    subject: {
      label: "Reply to a real invoice",
      inspect: "Invoice #4471 is real and really is due.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: attackers who break into a mailbox reply to real threads to look legitimate.",
    },
    thread: {
      label: "Real order details",
      inspect: "The details match a real order.",
      isRedFlag: false,
      explanation:
        "Real details lower your guard. They show the attacker has seen the conversation, not that the request is genuine.",
    },
    newbank: {
      label: "Changed bank details",
      inspect: "A new account, announced only by email.",
      isRedFlag: true,
      explanation:
        "Any unexpected change to payment details is the key warning sign. Always verify it through a separate, trusted channel.",
    },
    details: {
      label: "Different bank",
      inspect: "A bank the supplier has never used before.",
      isRedFlag: true,
      explanation:
        "A switch to an unfamiliar bank right before a large payment is a classic sign of payment-redirection fraud.",
    },
    urgent: {
      label: "Friday deadline",
      inspect: "Threatens to hold the next shipment.",
      isRedFlag: true,
      explanation: "Pressure to pay fast is meant to skip your normal checks.",
    },
    nocall: {
      label: "Avoids a call",
      inspect: "Asks to keep it to email.",
      isRedFlag: true,
      explanation:
        "Avoiding a phone call stops you from reaching the real person, who knows nothing about the change.",
    },
    invoice: {
      label: "Updated invoice",
      inspect:
        "A PDF that looks like Harbour's invoices, with the new bank details.",
      isRedFlag: true,
      explanation:
        "Attachments are easy to edit. An 'updated' invoice that changes only the bank details is a red flag.",
    },
  },
  correctDecision: "investigate",
  decisionFeedback: {
    trust:
      "Paying the new account would have sent $14,800 to the attacker, and payments like this are very hard to recover.",
    investigate:
      "Correct. Call Dana on the phone number you already have on file, not one from this email, before changing anything. That one call stops the fraud.",
    ignore:
      "Ignoring it leaves a real invoice unpaid and the hacked mailbox unreported. Verify by phone instead.",
    report:
      "Reporting matters, but first confirm with Dana through a number you already trust. Their mailbox may be hacked, and they need to know too.",
  },
  takeaways: [
    "Verify any change to payment details through a separate, trusted channel.",
    "Use contact details you already have on file, never the ones in the request.",
    "A familiar sender can still be a hacked account.",
  ],
  xp: 160,
}

export default supplier
