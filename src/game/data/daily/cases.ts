import type { CaseFile } from "../../model.ts"
import { reportFeedback } from "../cases/feedback.ts"

/*
 * The Daily Case dataset: ten short, standalone cases, one per day in this
 * order (see src/game/daily.ts). Every agent gets the same case on the same
 * day. Daily cases sit outside the campaign: they give no XP (`xp: 0`) and
 * never count as closed campaign cases. All names, companies and numbers are
 * fictional.
 *
 * Every case is either a scam to Report or a genuine message to Trust. The mix
 * is Report ×7, Trust ×3, so always picking "Report" is not a winning strategy.
 */

const taxRefund: CaseFile = {
  id: "daily-01",
  departmentId: "digital-deception",
  number: "DQ-01",
  title: "The Tax Refund Text",
  threatLevel: "High",
  briefing:
    "A citizen got this text saying they're owed a tax refund. It's tax season and they did file recently. Is it real?",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[sender|+1 (587) 555-0142]]",
    contactMeta: "Unknown number",
    messages: [
      {
        from: "them",
        text: "[[agency|CRA-NOTICE:]] [[amount|You have an outstanding refund of $482.19.]]",
        time: "11:02",
      },
      {
        from: "them",
        text: "[[link|Claim it by Interac deposit: cra-refund-ca.help/claim]]",
        time: "11:02",
      },
      {
        from: "them",
        text: "[[deadline|Refunds not claimed within 24h are returned to the Receiver General.]]",
        time: "11:03",
      },
      {
        from: "them",
        text: "[[season|Thank you for filing your 2025 return.]]",
        time: "11:03",
      },
    ],
  },
  hotspots: {
    sender: {
      label: "Personal mobile number",
      inspect: "A regular 10-digit mobile number, not a short code.",
      isRedFlag: true,
      explanation:
        "Government agencies don't text refunds from random mobile numbers.",
    },
    agency: {
      label: "Claims to be the tax agency",
      inspect: "Uses the agency's name in capitals to look official.",
      isRedFlag: true,
      explanation:
        "Impersonating the tax agency is one of the most common scams. The real agency never sends refunds by text link.",
    },
    amount: {
      label: "Exact refund amount",
      inspect: "A precise figure, to the cent.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: a precise number just makes the message feel real.",
    },
    link: {
      label: "Claim link",
      inspect:
        "Real domain: cra-refund-ca.help\nRegistered 3 days ago.\nNot a government (.gc.ca / canada.ca) address.",
      isRedFlag: true,
      explanation:
        "Government sites end in canada.ca or gc.ca. A look-alike domain on .help leads to a page that steals banking details.",
    },
    deadline: {
      label: "24-hour deadline",
      inspect: "Threatens to take the refund away.",
      isRedFlag: true,
      explanation: "Fake deadlines rush you past the moment where you'd check.",
    },
    season: {
      label: "Mentions your tax return",
      inspect: "Generic: almost everyone files in spring.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own, but scammers time these texts for tax season so the claim seems believable.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback(),
  takeaways: [
    "The tax agency doesn't send refunds through text links.",
    "Check refunds by signing in to the official site yourself, never through a link.",
    "Forward scam texts to 7726 (SPAM) to report them to your carrier.",
  ],
  xp: 0,
}

const orderConfirmation: CaseFile = {
  id: "daily-02",
  departmentId: "digital-deception",
  number: "DQ-02",
  title: "The Order Confirmation",
  threatLevel: "Low",
  briefing:
    "A citizen ordered running shoes from an online store last night. This email arrived this morning. Anything to worry about?",
  artifact: {
    kind: "email",
    fromName: "Northtrail Outfitters",
    fromAddress: "[[sender|orders@northtrail.ca]]",
    to: "you@mailbox.ca",
    subject: "[[subject|Your order #NT-20418 is confirmed]]",
    date: "Tue, 08:14",
    body: [
      "Hi Alex,",
      "[[thanks|Thanks for your order! Here's a summary:]] [[items|Trailrunner GTX, size 9 – $139.99]]",
      "[[shipping|It will ship within 2 business days. We'll email you a tracking number when it does.]]",
      "[[account|You can view your order any time by signing in to your account on our website.]]",
      "[[noask|We'll never ask for your password or payment details by email.]]",
    ],
  },
  hotspots: {
    sender: {
      label: "Sender address",
      inspect: "orders@northtrail.ca — the same domain as the store's website.",
      isRedFlag: false,
      explanation: "The address matches the store you actually bought from.",
    },
    subject: {
      label: "Order number",
      inspect: "Matches the order number on the checkout page you saw.",
      isRedFlag: false,
      explanation:
        "An order you really placed, with a matching number, is expected mail.",
    },
    thanks: {
      label: "Friendly greeting",
      inspect: "Uses your first name.",
      isRedFlag: false,
      explanation: "Normal for a store you gave your name to.",
    },
    items: {
      label: "Item and price",
      inspect: "Exactly what you ordered, at the price you paid.",
      isRedFlag: false,
      explanation: "The details match your real purchase.",
    },
    shipping: {
      label: "Shipping timeline",
      inspect: "No payment or action requested.",
      isRedFlag: false,
      explanation:
        "It asks nothing of you. Real confirmations inform; scams demand.",
    },
    account: {
      label: "Points you to the website",
      inspect: "No link: it tells you to sign in yourself.",
      isRedFlag: false,
      explanation: "Sending you to the site on your own is good practice.",
    },
    noask: {
      label: "Security notice",
      inspect: "A standard reminder.",
      isRedFlag: false,
      explanation:
        "Not a red flag. Legitimate businesses often remind customers of this.",
    },
  },
  correctDecision: "trust",
  decisionFeedback: {
    trust:
      "Correct. You placed this order, every detail matches, and it asks nothing of you. Not every email is a scam.",
    report:
      "Reporting genuine mail as a scam trains filters to block real messages. This one was legitimate.",
  },
  takeaways: [
    "Expected mail that matches something you did, and asks for nothing, is usually genuine.",
    "Real stores tell you to sign in yourself rather than pushing a link.",
    "Being suspicious of everything isn't the goal; spotting what's off is.",
  ],
  xp: 0,
}

const friendGiveaway: CaseFile = {
  id: "daily-03",
  departmentId: "identity-crisis",
  number: "DQ-03",
  title: "The Friend's Giveaway",
  threatLevel: "Moderate",
  briefing:
    "A citizen got this direct message from a close friend's account. They talk most weeks. Should they do what it says?",
  artifact: {
    kind: "chat",
    platform: "PhotoGram DM",
    contact: "[[contact|maya.travels]]",
    contactMeta: "[[history|Following each other since 2019]]",
    messages: [
      {
        from: "them",
        text: "[[excited|OMG I just won $2,000 in the PhotoGram creator giveaway!!]]",
        time: "21:16",
      },
      {
        from: "them",
        text: "[[you|You're totally eligible too, I nominated you!]]",
        time: "21:16",
      },
      {
        from: "them",
        text: "[[code|They're sending you a 6-digit code by text. Just send it to me and I'll enter it for you 💕]]",
        time: "21:17",
      },
      {
        from: "them",
        text: "[[hurry|Quick, it expires in 10 min!]]",
        time: "21:17",
      },
    ],
  },
  hotspots: {
    contact: {
      label: "Friend's real account",
      inspect: "It is your friend's genuine account, not a copy.",
      isRedFlag: false,
      explanation:
        "That's what makes it convincing: the account is real, but someone else may be in control of it.",
    },
    history: {
      label: "Long friendship",
      inspect: "Years of genuine history.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own. Hijacked accounts message the people who trust them most.",
    },
    excited: {
      label: "Too-good prize",
      inspect: "A big prize from a giveaway you've never heard of.",
      isRedFlag: true,
      explanation:
        "Sudden prize stories are the bait in account takeover scams.",
    },
    you: {
      label: "You're 'eligible' too",
      inspect: "Pulls you in personally.",
      isRedFlag: true,
      explanation: "It turns the story into a reason for you to act.",
    },
    code: {
      label: "Asks for your code",
      inspect:
        "The code is a login code for YOUR account, triggered by someone trying to sign in as you.",
      isRedFlag: true,
      explanation:
        "Sharing a verification code hands over your account. This is how the friend's account was likely taken too.",
    },
    hurry: {
      label: "10-minute timer",
      inspect: "Login codes do expire quickly.",
      isRedFlag: true,
      explanation:
        "The rush is real for the attacker: the code only works for a few minutes.",
    },
  },
  correctDecision: "report",
  decisionFeedback: {
    trust:
      "Sending the code gives the attacker your account, and they'll use it to message your friends next.",
    report:
      "Correct. Never send the code. Report the hacked account, then reach your friend another way, like a phone call: they probably don't know they've been hacked.",
  },
  takeaways: [
    "Never share a verification code, even with a friend.",
    "A real account can still be controlled by someone else.",
    "Check strange requests with the person through a different channel.",
  ],
  xp: 0,
}

const concertTickets: CaseFile = {
  id: "daily-04",
  departmentId: "marketplace-crimes",
  number: "DQ-04",
  title: "The Sold-Out Show",
  threatLevel: "High",
  briefing:
    "A citizen missed out on tickets to a sold-out concert. Then this listing appeared. Should they buy?",
  artifact: {
    kind: "listing",
    platform: "TradePost Marketplace",
    title: "2× Floor tickets – Aurora Lights tour, Saturday",
    price: "[[price|$180 for both]]",
    marketPrice: "Resale average: $640 for two",
    location: "[[location|Calgary, AB]]",
    seller: "[[seller|Jordan K.]]",
    sellerMeta: "[[joined|Joined this week · 0 ratings]]",
    description: [
      "[[story|Can't go anymore, family emergency. Just want them to go to a real fan.]]",
      "[[transfer|I'll send the tickets as screenshots once payment clears.]]",
    ],
    messages: [
      {
        from: "them",
        text: "[[payment|E-transfer only please, I've had people back out on me.]]",
        time: "14:30",
      },
      {
        from: "them",
        text: "[[pressure|3 other people are asking, first to pay gets them.]]",
        time: "14:31",
      },
    ],
  },
  hotspots: {
    price: {
      label: "Far below market",
      inspect: "About 70% below what everyone else charges.",
      isRedFlag: true,
      explanation:
        "Sold-out tickets don't sell for a fraction of their resale value. A price this low is bait.",
    },
    location: {
      label: "Local seller",
      inspect: "Same city as the concert.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: a local location is easy to fake, but it isn't suspicious in itself.",
    },
    seller: {
      label: "First name only",
      inspect: "No profile photo or other listings.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: many real sellers keep their profiles minimal.",
    },
    joined: {
      label: "Brand-new account",
      inspect: "Created this week, no sales history.",
      isRedFlag: true,
      explanation:
        "New accounts with no ratings are typical of sellers who disappear after one sale.",
    },
    story: {
      label: "Sympathy story",
      inspect: "A family emergency, unverifiable.",
      isRedFlag: true,
      explanation:
        "An emotional backstory explains away the low price and lowers your guard.",
    },
    transfer: {
      label: "Screenshot tickets",
      inspect: "Screenshots can be sold to dozens of buyers.",
      isRedFlag: true,
      explanation:
        "Real resale goes through the official ticket transfer. Screenshots are often fake or sold many times over.",
    },
    payment: {
      label: "E-transfer only",
      inspect: "No buyer protection.",
      isRedFlag: true,
      explanation:
        "E-transfers can't be reversed. Scammers insist on them for exactly that reason.",
    },
    pressure: {
      label: "Other buyers waiting",
      inspect: "Claims there's competition.",
      isRedFlag: true,
      explanation: "Invented competition pushes you to pay before you think.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback(),
  takeaways: [
    "Buy resale tickets through the official platform's transfer system.",
    "A deal far below market on something sold out is almost always fake.",
    "Never pay by e-transfer to a stranger for tickets.",
  ],
  xp: 0,
}

const prizeText: CaseFile = {
  id: "daily-05",
  departmentId: "money-trap",
  number: "DQ-05",
  title: "The Cruise Winner",
  threatLevel: "Moderate",
  briefing:
    "This text arrived out of nowhere. The citizen doesn't remember entering any contest. What should they do?",
  artifact: {
    kind: "chat",
    platform: "SMS",
    contact: "[[sender|+1 (902) 555-0177]]",
    contactMeta: "Unknown number",
    messages: [
      {
        from: "them",
        text: "[[win|Congratulations! Your number was selected for a FREE 7-day Caribbean cruise for 2!]]",
        time: "16:40",
      },
      {
        from: "them",
        text: "[[reply|Reply YES to confirm your prize or STOP to opt out.]]",
        time: "16:40",
      },
      {
        from: "them",
        text: "[[fees|Small port fees apply.]] [[brand|Offer by Sunwave Holidays.]]",
        time: "16:41",
      },
    ],
  },
  hotspots: {
    sender: {
      label: "Unknown number",
      inspect: "Not in contacts.",
      isRedFlag: true,
      explanation: "Prize texts from unknown numbers are mass-sent spam.",
    },
    win: {
      label: "A contest you never entered",
      inspect: "Your number was 'selected'.",
      isRedFlag: true,
      explanation: "You can't win a contest you didn't enter.",
    },
    reply: {
      label: "Reply YES or STOP",
      inspect: "Any reply confirms your number is active.",
      isRedFlag: true,
      explanation:
        "Replying — even STOP — tells spammers a real person reads this number, which brings more spam.",
    },
    fees: {
      label: "'Small' fees",
      inspect: "A cost hidden inside a free prize.",
      isRedFlag: true,
      explanation:
        "A free prize that costs money is the whole scam: the fees are what they collect.",
    },
    brand: {
      label: "Travel company name",
      inspect: "A name that sounds like a real company.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: a plausible brand name is just decoration.",
    },
  },
  correctDecision: "report",
  decisionFeedback: {
    trust:
      "Replying confirms your number and leads to a pitch for 'fees'. A prize you never entered for isn't real.",
    report:
      "Correct. Forward it to 7726 (SPAM), then delete and block, without replying to the number, not even STOP. Any reply marks your number as active.",
  },
  takeaways: [
    "You can't win a contest you never entered.",
    "Don't reply to spam texts, even with STOP.",
    "A 'free' prize with fees attached is a scam.",
  ],
  xp: 0,
}

const landlordAccount: CaseFile = {
  id: "daily-06",
  departmentId: "master-deception",
  number: "DQ-06",
  title: "The Landlord's New Account",
  threatLevel: "High",
  briefing:
    "A tenant pays rent by e-transfer every month. Two days before rent is due, this email arrives from their property manager.",
  artifact: {
    kind: "email",
    fromName: "Lakeside Property Management",
    fromAddress: "[[sender|rentals@lakeside-property.ca]]",
    to: "unit304@mailbox.ca",
    subject: "[[subject|Unit 304 – rent payment update]]",
    date: "Fri, 17:52",
    body: [
      "Dear Tenant,",
      "[[change|As of this month, please send rent to our new e-transfer address: payments.lakeside@quickmail.com]]",
      "[[reason|Our accounting team has moved to a new system.]] [[unit|Your rent for Unit 304 remains $1,650.]]",
      "[[late|Payments sent to the old address after the 1st will be considered late.]]",
      "[[sign|Regards, Lakeside Property Management]]",
    ],
  },
  hotspots: {
    sender: {
      label: "Sender address",
      inspect: "Looks like their usual domain, lakeside-property.ca.",
      isRedFlag: false,
      explanation:
        "The sender looks right, but addresses can be spoofed or hacked. That's why a payment change needs a check.",
    },
    subject: {
      label: "Your unit number",
      inspect: "Correct unit.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: anyone who saw a past email would know it.",
    },
    change: {
      label: "New payment address",
      inspect:
        "payments.lakeside@quickmail.com — a free webmail account, not the company domain.",
      isRedFlag: true,
      explanation:
        "A switch to a free email address for payments is the key warning sign. Real companies keep payments on their own domain.",
    },
    reason: {
      label: "Vague reason",
      inspect: "A 'new system', with no detail.",
      isRedFlag: true,
      explanation:
        "A vague reason for changing where money goes should always be confirmed.",
    },
    unit: {
      label: "Correct rent amount",
      inspect: "Matches your lease.",
      isRedFlag: false,
      explanation:
        "Real details make it convincing but don't prove who sent it.",
    },
    late: {
      label: "Late-payment threat",
      inspect: "Penalises using the old, known address.",
      isRedFlag: true,
      explanation:
        "Pressure to stop using the payment method you know is a classic redirection tactic.",
    },
    sign: {
      label: "No named person",
      inspect: "Signed by the company, no contact name or phone.",
      isRedFlag: true,
      explanation:
        "No one to call means no easy way to check — which is the point.",
    },
  },
  correctDecision: "report",
  decisionFeedback: {
    trust:
      "Sending rent to the new address could lose a month's rent to a scammer. Payment changes always need checking first.",
    report:
      "Correct. Don't send rent to the new address. Report the email, and call the property office on the number from your lease, not from this email: they'll want to know someone is impersonating them.",
  },
  takeaways: [
    "Any change to where you send money needs confirming by phone.",
    "Use contact details you already have, never ones in the message.",
    "A free webmail address for business payments is a warning sign.",
  ],
  xp: 0,
}

const fairBike: CaseFile = {
  id: "daily-07",
  departmentId: "marketplace-crimes",
  number: "DQ-07",
  title: "The Fair Bike Sale",
  threatLevel: "Low",
  briefing:
    "A citizen is shopping for a used bike and found this listing. They've arranged to see it. Any red flags?",
  artifact: {
    kind: "listing",
    platform: "TradePost Marketplace",
    title: "Commuter bike – 2021, medium frame",
    price: "[[price|$420]]",
    marketPrice: "Typical used price: $380–$480",
    location: "[[location|Halifax, NS · 3 km away]]",
    seller: "[[seller|Priya S.]]",
    sellerMeta: "[[ratings|Member since 2017 · 46 ratings · 4.9 ★]]",
    description: [
      "[[condition|Upgrading to an e-bike. New tires last spring, small scratch on the frame (see photo 4).]]",
      "[[serial|Happy to share the serial number so you can check it isn't reported stolen.]]",
    ],
    messages: [
      {
        from: "them",
        text: "[[meet|Sure! I can meet at the community centre on Saturday morning, you can test ride it there.]]",
        time: "19:05",
      },
      {
        from: "them",
        text: "[[cash|Cash or e-transfer on pickup, whatever's easier.]]",
        time: "19:06",
      },
    ],
  },
  hotspots: {
    price: {
      label: "Price",
      inspect: "Right in the normal range.",
      isRedFlag: false,
      explanation: "A fair market price, not a too-good-to-be-true deal.",
    },
    location: {
      label: "Nearby",
      inspect: "Local, and meeting in person.",
      isRedFlag: false,
      explanation: "You'll see the bike before paying.",
    },
    seller: {
      label: "Seller name",
      inspect: "Full first name and initial, profile photo.",
      isRedFlag: false,
      explanation: "Normal for a marketplace profile.",
    },
    ratings: {
      label: "Long history",
      inspect: "Years on the platform, many good ratings.",
      isRedFlag: false,
      explanation: "An established account with real reviews is reassuring.",
    },
    condition: {
      label: "Honest flaws",
      inspect: "Mentions a scratch and points to a photo.",
      isRedFlag: false,
      explanation: "Being upfront about flaws is a good sign.",
    },
    serial: {
      label: "Offers the serial number",
      inspect: "Invites you to check stolen-bike registries.",
      isRedFlag: false,
      explanation:
        "A seller who encourages checks has nothing to hide. Do run that check.",
    },
    meet: {
      label: "Public meeting, test ride",
      inspect: "A busy public place, in daylight.",
      isRedFlag: false,
      explanation: "Exactly how a safe marketplace sale should go.",
    },
    cash: {
      label: "Pay on pickup",
      inspect: "No money before you see the bike.",
      isRedFlag: false,
      explanation: "Paying only after inspecting the item protects you.",
    },
  },
  correctDecision: "trust",
  decisionFeedback: {
    trust:
      "Correct. Fair price, established seller, a public meetup and payment on pickup: this is what a safe sale looks like.",
    report:
      "Reporting an honest seller hurts a real person. This listing was legitimate.",
  },
  takeaways: [
    "Safe sales: fair price, meet in public, inspect before paying.",
    "An established seller history with real reviews is a good sign.",
    "Check a used bike's serial number against stolen-bike registries.",
  ],
  xp: 0,
}

const charityReceipt: CaseFile = {
  id: "daily-08",
  departmentId: "identity-crisis",
  number: "DQ-08",
  title: "The Year-End Receipt",
  threatLevel: "Low",
  briefing:
    "A citizen has donated monthly to a food bank for three years. In January this email arrives. Is it safe?",
  artifact: {
    kind: "email",
    fromName: "Harbourside Food Bank",
    fromAddress: "[[sender|receipts@harboursidefoodbank.ca]]",
    to: "[[to|you@mailbox.ca]]",
    subject: "[[subject|Your 2026 tax receipt is ready]]",
    date: "Thu, 10:30",
    body: [
      "[[greeting|Hi Alex,]]",
      "[[thanks|Thank you for your monthly gifts this year. Together they provided 260 meals.]]",
      "[[receipt|Your official tax receipt for $360 is ready. Sign in to your donor account on our website to download it.]]",
      "[[number|Registered charity no. 10987 6543 RR0001]]",
      "[[nopay|You don't need to do anything else. Your monthly gift continues as usual.]]",
    ],
  },
  hotspots: {
    sender: {
      label: "Sender address",
      inspect: "Same domain as the food bank's website and past receipts.",
      isRedFlag: false,
      explanation: "It matches the charity you actually give to.",
    },
    to: {
      label: "Your address",
      inspect: "Sent to you directly.",
      isRedFlag: false,
      explanation: "Addressed to you, not a hidden mailing list.",
    },
    subject: {
      label: "Tax receipt",
      inspect: "Expected: receipts arrive every January.",
      isRedFlag: false,
      explanation:
        "Charities send receipts at the start of each year. This one is on time.",
    },
    greeting: {
      label: "Uses your name",
      inspect: "Your first name, as on your donor account.",
      isRedFlag: false,
      explanation: "A charity you give to knows your name.",
    },
    thanks: {
      label: "Thank-you message",
      inspect: "No new request for money.",
      isRedFlag: false,
      explanation:
        "It thanks you and asks for nothing. Scams always want something.",
    },
    receipt: {
      label: "Correct amount, no link",
      inspect: "12 × $30 = $360, matching your bank statements.",
      isRedFlag: false,
      explanation:
        "The amount matches your real donations, and it tells you to sign in yourself rather than pushing a link.",
    },
    number: {
      label: "Registration number",
      inspect:
        "Matches the food bank's entry in the government's list of charities.",
      isRedFlag: false,
      explanation:
        "You can look up any charity's number in the official list. This one checks out.",
    },
    nopay: {
      label: "Nothing to do",
      inspect: "No deadline, no payment, no urgency.",
      isRedFlag: false,
      explanation: "No pressure and no request: the opposite of a scam.",
    },
  },
  correctDecision: "trust",
  decisionFeedback: {
    trust:
      "Correct. A charity you give to, a receipt you expect, the right amount, and nothing asked of you. This message is genuine.",
    report:
      "Reporting genuine mail as a scam trains filters to block real messages. This receipt was legitimate.",
  },
  takeaways: [
    "Expected messages that ask for nothing are usually genuine.",
    "Check a charity's registration number in the government's list of charities.",
    "Give through websites you find yourself, never through an unexpected link.",
  ],
  xp: 0,
}

const streamingRenewal: CaseFile = {
  id: "daily-09",
  departmentId: "digital-deception",
  number: "DQ-09",
  title: "The Streaming Renewal",
  threatLevel: "High",
  briefing:
    "A citizen subscribes to a streaming service. This email says their payment failed. Should they update their card?",
  artifact: {
    kind: "email",
    fromName: "StreamBox Billing",
    fromAddress: "[[sender|billing@streambox-accounts.co]]",
    to: "[[to|undisclosed-recipients]]",
    subject: "[[subject|⚠ Your membership is on hold]]",
    date: "Sun, 06:03",
    body: [
      "[[greeting|Dear Customer,]]",
      "[[failed|We couldn't process your last payment.]]",
      "[[link|Update your payment details here: streambox-accounts.co/billing]]",
      "[[suspend|If we don't hear from you in 48 hours, your account and watch history will be deleted.]]",
      "[[team|The StreamBox Team]]",
    ],
  },
  hotspots: {
    sender: {
      label: "Look-alike domain",
      inspect:
        "The real service uses streambox.com. This is streambox-accounts.co.",
      isRedFlag: true,
      explanation:
        "Extra words and a different ending (.co instead of .com) are classic look-alike tricks.",
    },
    to: {
      label: "Hidden recipients",
      inspect: "Sent to a hidden list, not your address.",
      isRedFlag: true,
      explanation: "A real billing notice is sent to you, not to a mass list.",
    },
    subject: {
      label: "Alarm subject",
      inspect: "A warning sign emoji to grab attention.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: real services also flag billing issues.",
    },
    greeting: {
      label: "Generic greeting",
      inspect: "Doesn't use your name.",
      isRedFlag: true,
      explanation:
        "Your provider knows your name. 'Dear Customer' suggests a mass email.",
    },
    failed: {
      label: "Failed payment",
      inspect: "No amount, card ending or date.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own — cards do expire — but check it in the app, not via the email.",
    },
    link: {
      label: "Billing link",
      inspect: "Leads to the look-alike domain.",
      isRedFlag: true,
      explanation:
        "The page copies the real sign-in to steal your password and card number.",
    },
    suspend: {
      label: "Deletion threat",
      inspect: "48 hours, or lose everything.",
      isRedFlag: true,
      explanation:
        "Threats of loss are designed to make you act before you think.",
    },
    team: {
      label: "Sign-off",
      inspect: "Generic team signature.",
      isRedFlag: false,
      explanation:
        "Not a red flag on its own: most companies sign off this way.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback(),
  takeaways: [
    "Check billing problems by opening the app or typing the site yourself.",
    "Look closely at the domain: extra words and odd endings are warning signs.",
    "Use your email's 'Report phishing' button.",
  ],
  xp: 0,
}

const hydroVoicemail: CaseFile = {
  id: "daily-10",
  departmentId: "money-trap",
  number: "DQ-10",
  title: "The Power Cut-Off Call",
  threatLevel: "Critical",
  briefing:
    "A small café owner missed a call during the lunch rush. This is the voicemail transcript. Should they call back and pay?",
  artifact: {
    kind: "chat",
    platform: "Voicemail · transcript",
    contact: "[[caller|Prov. Hydro Services · +1 (888) 555-0110]]",
    contactMeta: "[[display|Caller ID name shown]]",
    messages: [
      {
        from: "them",
        text: "[[overdue|This is a final notice. Your business has an overdue balance of $1,284.]]",
        time: "12:24",
      },
      {
        from: "them",
        text: "[[cutoff|A crew is scheduled to disconnect your power within 45 minutes.]]",
        time: "12:24",
      },
      {
        from: "them",
        text: "[[method|To stop it, pay at a Bitcoin ATM or with prepaid gift cards, then call us back with the codes.]]",
        time: "12:25",
      },
      {
        from: "them",
        text: "[[callback|Call this number back now. Do not call the main customer line, it has long wait times.]]",
        time: "12:25",
      },
    ],
  },
  hotspots: {
    caller: {
      label: "Utility name on caller ID",
      inspect: "Caller ID names and numbers can be faked.",
      isRedFlag: false,
      explanation:
        "Not proof either way: caller ID is easy to spoof, so it can't be trusted.",
    },
    display: {
      label: "Caller ID shown",
      inspect: "The phone displayed a name.",
      isRedFlag: false,
      explanation: "A displayed name proves nothing about who called.",
    },
    overdue: {
      label: "Surprise overdue bill",
      inspect: "Your account shows the last bill was paid.",
      isRedFlag: true,
      explanation:
        "A debt you've never been told about by mail or on your account is a warning sign.",
    },
    cutoff: {
      label: "45-minute cut-off",
      inspect: "Utilities give written notice well in advance.",
      isRedFlag: true,
      explanation:
        "Real disconnections follow written notices over weeks, not a single call with minutes to spare.",
    },
    method: {
      label: "Bitcoin ATM or gift cards",
      inspect: "Untraceable, irreversible payments.",
      isRedFlag: true,
      explanation:
        "No real utility accepts Bitcoin ATMs or gift cards. This payment demand alone confirms the scam.",
    },
    callback: {
      label: "Avoid the main line",
      inspect: "Steers you away from the official number.",
      isRedFlag: true,
      explanation:
        "Telling you not to use the official line stops you from discovering the account is fine.",
    },
  },
  correctDecision: "report",
  decisionFeedback: reportFeedback(),
  takeaways: [
    "No real company takes payment by gift card or Bitcoin ATM.",
    "Utilities send written notices long before any disconnection.",
    "Call back on the number from your bill, never the one in the message.",
  ],
  xp: 0,
}

/** The rotation, in the order the days cycle through them. */
export const DAILY_CASES: CaseFile[] = [
  taxRefund,
  orderConfirmation,
  friendGiveaway,
  concertTickets,
  prizeText,
  landlordAccount,
  fairBike,
  charityReceipt,
  streamingRenewal,
  hydroVoicemail,
]
