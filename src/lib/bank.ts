/**
 * bank.ts — the Common Thread theme bank. ONE data file holds every
 * set the game can deal: a hidden theme, five clue words ordered
 * hardest hint first and giveaway last, and three decoy themes.
 *
 * YEARLY FRESHNESS (Keith's rule, Nov 27, 2026): players with good
 * memories will remember repeated sets, so the bank is built for
 * yearly replacement.
 *  - Every set carries a `season` — the bank year it belongs to.
 *  - The game deals ONLY the active season's sets (ACTIVE_SEASON
 *    below), in a seeded no-repeat rotation across the whole active
 *    bank: no set repeats until its tier's pool is exhausted.
 *  - Next year's bank is a DATA-ONLY swap: add the new year's sets
 *    with the new season number and flip ACTIVE_SEASON. No code
 *    changes. The swap procedure is written out in the review
 *    document (Common-Thread-Theme-Bank) so a refresh needs no
 *    archaeology.
 *
 * Categories: "business" (themes a small-business owner lives),
 * "general" (everyday life and wordplay), "seasonal" (holiday sets,
 * deliberately obvious and fun. Each seasonal set deals on exactly
 * one day a year, its designated day inside its window; every other
 * day deals the normal rotation).
 *
 * No em dashes anywhere in bank copy (Keith's standing rule).
 */

export type Tier = "easy" | "standard" | "hard";
export type Category = "business" | "general" | "seasonal";

export interface ThemeSet {
  id: string;
  /** The hidden theme — never displayed during play. */
  theme: string;
  /** Five clue words, ordered hardest hint first, giveaway last. */
  words: readonly [string, string, string, string, string];
  /** Three decoy themes shown beside the real one at guess time. */
  decoys: readonly [string, string, string];
  tier: Tier;
  category: Category;
  tags: readonly string[];
  /** The bank year this set belongs to (the yearly freshness rule). */
  season: number;
  /**
   * Seasonal sets only: the dealing window as MM-DD bounds in the
   * same calendar year, inclusive both ends, plus `day`: the one
   * MM-DD inside the window on which this set deals each year.
   * Windows recur yearly.
   */
  window?: { start: string; end: string; day: string; label: string };
}

/** The bank year currently being dealt. Flip this (data only) when a
 *  new year's sets land — see the review document for the procedure. */
export const ACTIVE_SEASON = 2026;

export const THEME_BANK: readonly ThemeSet[] = [
  // ── Business · Easy ─────────────────────────────────────────────
  {
    id: "biz-invoice-parts",
    theme: "Things you find on an invoice",
    words: ["Net 30", "Remit", "Subtotal", "Line item", "Invoice number"],
    decoys: ["Parts of a business plan", "Lines in a contract", "Things in a tax return"],
    tier: "easy", category: "business", tags: ["paperwork", "money"], season: 2026,
  },
  {
    id: "biz-owner-hats",
    theme: "Jobs the owner ends up doing",
    words: ["Janitor", "Bookkeeper", "Mechanic", "Salesperson", "Boss"],
    decoys: ["Jobs posted on a job board", "Roles in a big corporation", "Trades that need a license"],
    tier: "easy", category: "business", tags: ["owner life"], season: 2026,
  },
  {
    id: "biz-late-pay-reasons",
    theme: "Reasons a customer pays late",
    words: ["On vacation", "Forgot", "Tight month", "Lost the bill", "Cash flow"],
    decoys: ["Reasons a job runs long", "Excuses for missing a meeting", "Reasons a shop loses money"],
    tier: "easy", category: "business", tags: ["money", "customers"], season: 2026,
  },
  {
    id: "biz-plumber-van",
    theme: "Tools in a plumber's van",
    words: ["Auger", "Teflon tape", "Basin wrench", "Plunger", "Pipe wrench"],
    decoys: ["Tools in a kitchen drawer", "Gear for a fishing trip", "Tools in an electrician's bag"],
    tier: "easy", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-pl-lines",
    theme: "Lines on a profit and loss statement",
    words: ["COGS", "Operating expenses", "Gross profit", "Revenue", "Net income"],
    decoys: ["Sections of a business plan", "Things a bank asks for", "Rows in a payroll sheet"],
    tier: "easy", category: "business", tags: ["money", "numbers"], season: 2026,
  },
  {
    id: "biz-landlord-checks",
    theme: "Things a landlord checks on an applicant",
    words: ["References", "Pay stubs", "Credit score", "Rental history", "Background check"],
    decoys: ["Things a bank checks for a loan", "Things on a job application", "Items in a home inspection"],
    tier: "easy", category: "business", tags: ["rentals"], season: 2026,
  },
  {
    id: "biz-shop-insurance",
    theme: "Insurance a small business carries",
    words: ["Umbrella", "Liability", "Workers' comp", "Commercial auto", "Business owner's policy"],
    decoys: ["Permits a shop needs", "Taxes a business pays", "Policies in an employee handbook"],
    tier: "easy", category: "business", tags: ["protection"], season: 2026,
  },
  {
    id: "biz-kitchen-sounds",
    theme: "Sounds in a busy restaurant kitchen",
    words: ["Sizzle", "Chopping", "Timer beep", "Steam hiss", "Order called"],
    decoys: ["Sounds in an auto shop", "Sounds at a construction site", "Sounds in a hospital"],
    tier: "easy", category: "business", tags: ["food", "senses"], season: 2026,
  },
  {
    id: "biz-register-drawer",
    theme: "Things in a cash register",
    words: ["Receipt tape", "Pennies", "Quarters", "Ones", "Register key"],
    decoys: ["Things in a desk drawer", "Things in a glove box", "Things at a bank teller window"],
    tier: "easy", category: "business", tags: ["money", "retail"], season: 2026,
  },
  {
    id: "biz-site-crew",
    theme: "People who work on a building site",
    words: ["Framer", "Roofer", "Plumber", "Electrician", "Foreman"],
    decoys: ["People at a hospital", "Jobs in a warehouse", "Crew on a ship"],
    tier: "easy", category: "business", tags: ["trades", "people"], season: 2026,
  },
  {
    id: "biz-front-desk",
    theme: "Jobs of the front desk",
    words: ["Takes messages", "Books appointments", "Greets walk-ins", "Answers the phone", "First voice you hear"],
    decoys: ["Jobs of the night shift", "Things a manager does", "Duties of a delivery driver"],
    tier: "easy", category: "business", tags: ["people", "customers"], season: 2026,
  },
  {
    id: "biz-how-found",
    theme: "How customers find a small business",
    words: ["Drove past", "A friend said", "Google search", "Reviews", "Word of mouth"],
    decoys: ["How owners find employees", "Ways a shop advertises", "Reasons people move to a town"],
    tier: "easy", category: "business", tags: ["marketing", "customers"], season: 2026,
  },
  {
    id: "biz-card-print",
    theme: "Things printed on a business card",
    words: ["Logo", "Slogan", "Title", "Phone number", "Email address"],
    decoys: ["Things on a driver's license", "Parts of a resume", "Things on a store sign"],
    tier: "easy", category: "business", tags: ["marketing", "paperwork"], season: 2026,
  },
  {
    id: "biz-food-truck-costs",
    theme: "Costs of running a food truck",
    words: ["Commissary", "Propane", "Permits", "Fuel", "Food stock"],
    decoys: ["Costs of a road trip", "Things a caterer brings", "Fees at a farmers market"],
    tier: "easy", category: "business", tags: ["food", "money"], season: 2026,
  },
  {
    id: "biz-handbook",
    theme: "Things covered in an employee handbook",
    words: ["Dress code", "Overtime", "Vacation days", "Safety rules", "Who to call out to"],
    decoys: ["Things in a lease", "Chapters in a training manual", "Rules at a school"],
    tier: "easy", category: "business", tags: ["people", "paperwork"], season: 2026,
  },
  {
    id: "biz-booming-signs",
    theme: "Signs business is booming",
    words: ["Full parking lot", "Phones ringing", "Wait list", "Sold out signs", "Line at the counter"],
    decoys: ["Signs a shop is closing", "Signs of a holiday weekend", "Signs of bad weather coming"],
    tier: "easy", category: "business", tags: ["growth"], season: 2026,
  },
  {
    id: "biz-bookkeeper-asks",
    theme: "Things your bookkeeper asks you for",
    words: ["Mileage log", "Statements", "Payroll records", "Invoices", "Receipts"],
    decoys: ["Things the IRS asks for", "Things a new hire fills out", "Papers in a loan file"],
    tier: "easy", category: "business", tags: ["money", "paperwork"], season: 2026,
  },
  {
    id: "biz-storefront-parts",
    theme: "Parts of a storefront",
    words: ["Awning", "Decals", "Hours posted", "Display window", "Open sign"],
    decoys: ["Parts of a house", "Things at a trade show booth", "Parts of a food truck"],
    tier: "easy", category: "business", tags: ["retail"], season: 2026,
  },
  {
    id: "biz-permits",
    theme: "Permits and licenses a shop needs",
    words: ["Sign permit", "Fire inspection", "Food handler card", "Health permit", "Business license"],
    decoys: ["Inspections on a house sale", "Cards in a wallet", "Things that expire"],
    tier: "easy", category: "business", tags: ["paperwork", "rules"], season: 2026,
  },
  {
    id: "biz-bakery-morning",
    theme: "Morning jobs at a bakery",
    words: ["Proofing", "Case stocked", "Coffee brewing", "First customers", "Ovens on"],
    decoys: ["Jobs at a diner", "Steps in a recipe", "Morning jobs at a farm"],
    tier: "easy", category: "business", tags: ["food", "routine"], season: 2026,
  },
  {
    id: "biz-logo-places",
    theme: "Places a shop's logo shows up",
    words: ["Receipt", "Uniform", "Truck door", "Window decal", "Business card"],
    decoys: ["Things a franchise sends you", "Parts of a uniform", "Signs you can buy"],
    tier: "easy", category: "business", tags: ["marketing"], season: 2026,
  },
  {
    id: "biz-first-calls",
    theme: "People you call when starting a business",
    words: ["Landlord", "Insurance agent", "Banker", "Accountant", "Lawyer"],
    decoys: ["People you call in an emergency", "Guests at a ribbon cutting", "People on a board of directors"],
    tier: "easy", category: "business", tags: ["startup", "people"], season: 2026,
  },
  {
    id: "biz-job-slows",
    theme: "Things that slow a job down",
    words: ["Change order", "Missing part", "Permit delay", "Sick call", "Rain"],
    decoys: ["Reasons a customer complains", "Things that cost extra", "Problems with old buildings"],
    tier: "easy", category: "business", tags: ["trades", "problems"], season: 2026,
  },
  // ── Business · Standard ─────────────────────────────────────────
  {
    id: "biz-overhead",
    theme: "Overhead costs",
    words: ["Software subscriptions", "Payroll taxes", "Utilities", "Insurance", "Rent"],
    decoys: ["Things that are tax deductible", "Startup costs", "Things on a balance sheet"],
    tier: "standard", category: "business", tags: ["money"], season: 2026,
  },
  {
    id: "biz-review-mentions",
    theme: "Things a five-star review mentions",
    words: ["Fair price", "Cleaned up after", "Came back", "Named the tech", "Five stars"],
    decoys: ["Things a complaint mentions", "Lines in a thank-you note", "What a survey asks"],
    tier: "standard", category: "business", tags: ["customers", "marketing"], season: 2026,
  },
  {
    id: "biz-sunday-night",
    theme: "Sunday night jobs for an owner",
    words: ["Payroll", "The schedule", "Invoices", "Week plan", "Worry"],
    decoys: ["Things done on Monday morning", "Chores at home", "End-of-month tasks"],
    tier: "standard", category: "business", tags: ["owner life", "routine"], season: 2026,
  },
  {
    id: "biz-estimate-parts",
    theme: "Parts of an estimate",
    words: ["Exclusions", "Timeline", "Materials", "Labor", "Bottom line"],
    decoys: ["Parts of a contract", "Sections of an invoice", "Things a customer negotiates"],
    tier: "standard", category: "business", tags: ["paperwork", "money"], season: 2026,
  },
  {
    id: "biz-renewals",
    theme: "Things a business must renew",
    words: ["Domain name", "Warranty", "Lease", "Insurance", "License"],
    decoys: ["Things in a fridge", "Documents to shred", "Subscriptions"],
    tier: "standard", category: "business", tags: ["paperwork"], season: 2026,
  },
  {
    id: "biz-turn-down-job",
    theme: "Reasons to say no to a job",
    words: ["Gut feeling", "Too far", "Wrong fit", "No capacity", "Wants it for nothing"],
    decoys: ["Reasons a job loses money", "Reasons customers say no", "Signs a customer will be trouble"],
    tier: "standard", category: "business", tags: ["judgment"], season: 2026,
  },
  {
    id: "biz-glove-box",
    theme: "Things in a work truck's glove box",
    words: ["Napkins", "Charger", "Insurance card", "Registration", "Gloves"],
    decoys: ["Things in a toolbox", "Things in a lunch cooler", "Things under the seat"],
    tier: "standard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-health-inspector",
    theme: "Things a health inspector checks",
    words: ["Food labels", "Hand sink", "Floor drains", "Fridge temperature", "Thermometer"],
    decoys: ["Things a fire inspector checks", "Kitchen cleaning list", "Things a new cook learns"],
    tier: "standard", category: "business", tags: ["food", "rules"], season: 2026,
  },
  {
    id: "biz-nobody-wants",
    theme: "Jobs nobody at the shop wants",
    words: ["Inventory", "Cold calls", "The grease trap", "Bathroom duty", "Cleaning the shop fridge"],
    decoys: ["Jobs for the new hire", "Weekend chores", "Things done after closing"],
    tier: "standard", category: "business", tags: ["people", "humor"], season: 2026,
  },
  {
    id: "biz-comes-on-roll",
    theme: "Things that come on a roll",
    words: ["Stretch wrap", "Butcher paper", "Labels", "Receipt tape", "Tickets"],
    decoys: ["Things that come in a case", "Office supplies", "Packing materials"],
    tier: "standard", category: "business", tags: ["supplies", "wordplay"], season: 2026,
  },
  {
    id: "biz-owner-numbers",
    theme: "Numbers an owner checks every week",
    words: ["Backlog", "Overtime hours", "Margin", "Cash in the bank", "Jobs booked"],
    decoys: ["Numbers on a tax form", "Things in a sales report", "Goals for next year"],
    tier: "standard", category: "business", tags: ["numbers", "money"], season: 2026,
  },
  {
    id: "biz-driver-needs",
    theme: "What a delivery driver needs from you",
    words: ["Gate code", "Dolly", "Signature", "Phone number", "Address"],
    decoys: ["What a mover asks", "Things on a shipping label", "Info for a taxi"],
    tier: "standard", category: "business", tags: ["deliveries"], season: 2026,
  },
  {
    id: "biz-good-hire-signs",
    theme: "Signs you hired the right person",
    words: ["Owns mistakes", "Asks questions", "Early", "Helps others", "Steady"],
    decoys: ["Signs of a good customer", "Things on a reference call", "First-week tasks"],
    tier: "standard", category: "business", tags: ["people", "hiring"], season: 2026,
  },
  {
    id: "biz-by-the-hour",
    theme: "Things billed by the hour",
    words: ["Equipment rental", "Truck rental", "Consulting", "Bookkeeping", "Labor"],
    decoys: ["Things billed by the job", "Things on a retainer", "Services with a flat fee"],
    tier: "standard", category: "business", tags: ["money"], season: 2026,
  },
  {
    id: "biz-regular-perks",
    theme: "Perks of being a regular",
    words: ["First call", "A tab", "The good table", "A wave", "Their usual"],
    decoys: ["Things a new customer gets", "Signs a customer likes you", "Parts of a loyalty program"],
    tier: "standard", category: "business", tags: ["customers"], season: 2026,
  },
  {
    id: "biz-behind-counter",
    theme: "Things behind the shop counter",
    words: ["Rubber bands", "Spare keys", "Tape", "Scissors", "Pens that work"],
    decoys: ["Things in a junk drawer", "Things in a cash drawer", "Things in a teacher's desk"],
    tier: "standard", category: "business", tags: ["retail"], season: 2026,
  },
  {
    id: "biz-phone-ringing",
    theme: "Why the phone won't stop ringing",
    words: ["Coupon day", "Monday morning", "Heat wave", "Storm damage", "Word got out"],
    decoys: ["Why the shop is empty", "Busy season signs", "Reasons to hire help"],
    tier: "standard", category: "business", tags: ["busy"], season: 2026,
  },
  {
    id: "biz-sign-says",
    theme: "Things a shop sign might say",
    words: ["Cash only", "Under new management", "Now hiring", "Sale", "Open"],
    decoys: ["Things a billboard says", "Notes on the door", "Ads in the paper"],
    tier: "standard", category: "business", tags: ["retail", "marketing"], season: 2026,
  },
  {
    id: "biz-sneak-costs",
    theme: "Costs that sneak up on a business",
    words: ["Shrinkage", "Software creep", "Card fees", "Small repairs", "Supplier price hikes"],
    decoys: ["Things in a budget", "Reasons to raise prices", "Expenses at tax time"],
    tier: "standard", category: "business", tags: ["money"], season: 2026,
  },
  {
    id: "biz-returns-counter",
    theme: "Why customers come back to the returns counter",
    words: ["Changed mind", "Didn't fit", "Wrong color", "Broken", "Receipt in hand"],
    decoys: ["Why customers leave reviews", "Things customers forget", "Reasons for a refund"],
    tier: "standard", category: "business", tags: ["customers", "retail"], season: 2026,
  },
  {
    id: "biz-whiteboard",
    theme: "Things on the break-room whiteboard",
    words: ["A running joke", "Who owes what", "Phone numbers", "The special", "The schedule"],
    decoys: ["Things on a menu board", "Things on a sticky note", "Notes from a meeting"],
    tier: "standard", category: "business", tags: ["people", "routine"], season: 2026,
  },
  {
    id: "biz-closing-counts",
    theme: "Things counted at closing time",
    words: ["Miles", "Tips", "Hours", "Stock", "The till"],
    decoys: ["Things counted at tax time", "A bartender's checklist", "End-of-day reports"],
    tier: "standard", category: "business", tags: ["routine", "money"], season: 2026,
  },
  {
    id: "biz-shop-deliveries",
    theme: "Things that show up at the shop",
    words: ["Fuel", "Lunch for the crew", "Parts", "Supplies", "The mail"],
    decoys: ["Things customers bring", "Morning deliveries at a diner", "What the mailman carries"],
    tier: "standard", category: "business", tags: ["deliveries"], season: 2026,
  },
  {
    id: "biz-customer-red-flags",
    theme: "Warning signs in a new customer",
    words: ["Bad-mouths everyone", "Wants a deal for exposure", "No deposit", "Rush everything", "Haggling before hello"],
    decoys: ["Signs of a great customer", "Things customers say", "Reasons to raise a price"],
    tier: "standard", category: "business", tags: ["customers", "judgment"], season: 2026,
  },
  {
    id: "biz-first-aid-kit",
    theme: "In the shop's first aid kit",
    words: ["Gauze", "Antiseptic", "Ice pack", "Tape", "Bandages"],
    decoys: ["In a glove box", "In a tackle box", "Camping supplies"],
    tier: "standard", category: "business", tags: ["safety"], season: 2026,
  },
  {
    id: "biz-mentor-advice",
    theme: "Advice every new owner hears",
    words: ["Keep every receipt", "Hire slow", "Rest is work too", "Charge more", "It takes longer than you think"],
    decoys: ["Advice for new parents", "Things a banker says", "Lines from a graduation speech"],
    tier: "standard", category: "business", tags: ["wisdom"], season: 2026,
  },
  {
    id: "biz-on-a-schedule",
    theme: "Things that run on a schedule",
    words: ["Maintenance", "Inspections", "Deliveries", "Social posts", "Payroll"],
    decoys: ["Things done daily", "Calendar items", "Automatic payments"],
    tier: "standard", category: "business", tags: ["routine"], season: 2026,
  },
  {
    id: "biz-lose-employee",
    theme: "Ways to lose a good employee",
    words: ["Broken promises", "Chaos", "No thanks ever", "Micromanaging", "Pay that lags"],
    decoys: ["Ways to keep customers", "Signs someone will quit", "Bad boss habits"],
    tier: "standard", category: "business", tags: ["people", "leadership"], season: 2026,
  },
  {
    id: "biz-loading-dock",
    theme: "Things on a loading dock",
    words: ["A bell to ring", "Clipboards", "Hand truck", "Shrink wrap", "Pallets"],
    decoys: ["Things in a warehouse aisle", "Moving day supplies", "Things at a freight depot"],
    tier: "standard", category: "business", tags: ["deliveries"], season: 2026,
  },
  {
    id: "biz-best-customer",
    theme: "What your best customer does",
    words: ["Refers friends", "Patient when it's busy", "Tips well", "Says thanks", "Pays early"],
    decoys: ["What a regular does", "Things that earn a discount", "Review material"],
    tier: "standard", category: "business", tags: ["customers"], season: 2026,
  },
  {
    id: "biz-square-foot",
    theme: "Things priced by the square foot",
    words: ["Paint coverage", "Flooring", "Carpet", "Rent", "The lease"],
    decoys: ["Things measured in gallons", "Ways to measure a room", "Real estate terms"],
    tier: "standard", category: "business", tags: ["money", "space"], season: 2026,
  },
  {
    id: "biz-two-people-jobs",
    theme: "Jobs that take two people",
    words: ["Hanging the sign", "Roof work", "The big delivery", "Moving the safe", "Tree work"],
    decoys: ["Jobs for a crew", "Weekend projects", "Things you hire out"],
    tier: "standard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-shop-dog",
    theme: "The shop dog's duties",
    words: ["Naps in the sun patch", "Begs at lunch", "Rides in the truck", "Greets everyone", "Official greeter"],
    decoys: ["Things a mascot does", "A guard dog's jobs", "Things cats do at a barn"],
    tier: "standard", category: "business", tags: ["humor"], season: 2026,
  },
  {
    id: "biz-opening-sounds",
    theme: "First sounds of the business day",
    words: ["Alarm code", "Lights on", "Coffee starting", "Key in the lock", "Open sign"],
    decoys: ["Sounds at closing", "Morning sounds at home", "Sounds in an office"],
    tier: "standard", category: "business", tags: ["routine", "senses"], season: 2026,
  },
  // ── Business · Hard ─────────────────────────────────────────────
  {
    id: "biz-write-offs",
    theme: "Things a business writes off",
    words: ["A lost cause", "Spoiled stock", "An old laptop", "A bad debt", "A totaled truck"],
    decoys: ["Things thrown away", "Things sold at a loss", "Things insurance covers"],
    tier: "hard", category: "business", tags: ["money", "wordplay"], season: 2026,
  },
  {
    id: "biz-strings-attached",
    theme: "Things that come with strings attached",
    words: ["A favor", "A free trial", "A grant", "A loan", "A franchise agreement"],
    decoys: ["Things that are free", "Deals too good to refuse", "Things you sign"],
    tier: "hard", category: "business", tags: ["wordplay", "judgment"], season: 2026,
  },
  {
    id: "biz-lose-sleep",
    theme: "Things an owner loses sleep over",
    words: ["A key employee's mood", "The lease", "A bad review", "Next month's cash", "Making payroll"],
    decoys: ["Things on an owner's mind", "Friday problems", "Reasons to sell the business"],
    tier: "hard", category: "business", tags: ["owner life"], season: 2026,
  },
  {
    id: "biz-grandfathered",
    theme: "Things that are grandfathered in",
    words: ["A handshake deal", "Old pricing for regulars", "The original sign", "A long-time tenant", "The founding recipe"],
    decoys: ["Old things a shop keeps", "Things from the first owner", "Traditions"],
    tier: "hard", category: "business", tags: ["wordplay", "history"], season: 2026,
  },
  {
    id: "biz-multiply-good",
    theme: "Things that multiply when business is good",
    words: ["Headaches", "Hours", "Reviews", "Referrals", "Regulars"],
    decoys: ["Signs of growth", "Things money buys", "Good problems to have"],
    tier: "hard", category: "business", tags: ["growth"], season: 2026,
  },
  {
    id: "biz-run-out-of",
    theme: "Things you can run out of besides money",
    words: ["Excuses", "Patience", "Ice on a hot day", "Business cards", "Time"],
    decoys: ["Things a shop restocks", "Things that run low", "Party supplies"],
    tier: "hard", category: "business", tags: ["wordplay"], season: 2026,
  },
  {
    id: "biz-worth-waiting",
    theme: "Things a customer will wait for",
    words: ["The one they trust", "Quality work", "A fair price", "A table at the good place", "Food worth it"],
    decoys: ["Things worth waiting for", "Signs of quality", "Why lines form"],
    tier: "hard", category: "business", tags: ["customers"], season: 2026,
  },
  {
    id: "biz-handed-down",
    theme: "Things handed down in a family business",
    words: ["The debts", "The regulars", "The truck", "The recipe", "The name over the door"],
    decoys: ["Things in a will", "What a founder leaves behind", "Family heirlooms"],
    tier: "hard", category: "business", tags: ["family", "history"], season: 2026,
  },
  {
    id: "biz-under-the-table",
    theme: "Things done under the table",
    words: ["A cash bonus", "Extra hours", "A side deal", "A quiet discount", "Pay without paperwork"],
    decoys: ["Things done after hours", "Favors between friends", "Things paid in cash"],
    tier: "hard", category: "business", tags: ["wordplay"], season: 2026,
  },
  {
    id: "biz-appreciate",
    theme: "Things that appreciate",
    words: ["The brand", "A loyal following", "The wine cellar", "The location", "The building itself"],
    decoys: ["Things on a balance sheet", "What investors look at", "Things that cost more every year"],
    tier: "hard", category: "business", tags: ["money", "wordplay"], season: 2026,
  },
  {
    id: "biz-has-a-season",
    theme: "Businesses with a season",
    words: ["Ice cream", "Snow plowing", "Tax prep", "Pumpkin everything", "The patio"],
    decoys: ["Things that come and go", "Part-time work", "Holiday offers"],
    tier: "hard", category: "business", tags: ["seasons"], season: 2026,
  },
  {
    id: "biz-yes-too-fast",
    theme: "Things an owner says yes to too fast",
    words: ["One more location", "Every favor asked", "A rush job", "A friendly discount", "Every shift nobody wants"],
    decoys: ["Owner mistakes", "Things that fill a calendar", "Ways to burn out"],
    tier: "hard", category: "business", tags: ["judgment", "owner life"], season: 2026,
  },
  {
    id: "biz-on-the-house",
    theme: "Things that are on the house",
    words: ["A replacement for a mistake", "A sample", "A refill", "A dessert", "A round for the regulars"],
    decoys: ["Things that are free", "Customer perks", "Things a bartender gives away"],
    tier: "hard", category: "business", tags: ["wordplay", "customers"], season: 2026,
  },
  {
    id: "biz-come-back",
    theme: "Things that come back",
    words: ["Tax time", "The lunch rush", "A boomerang employee", "The seasons", "Your regulars"],
    decoys: ["Cycles in business", "Repeat business", "Things on a loop"],
    tier: "hard", category: "business", tags: ["wordplay"], season: 2026,
  },
  {
    id: "biz-booked-solid",
    theme: "Things that are booked",
    words: ["Solid through March", "A venue", "A band for the party", "Next month's jobs", "A full calendar"],
    decoys: ["Things that are reserved", "Signs of a busy season", "Things that sell out"],
    tier: "hard", category: "business", tags: ["wordplay", "busy"], season: 2026,
  },
  {
    id: "biz-farmed-out",
    theme: "Work owners farm out",
    words: ["The website", "Cleaning", "Deliveries", "Bookkeeping", "Payroll"],
    decoys: ["Things an owner delegates", "Services you can hire", "Back-office work"],
    tier: "hard", category: "business", tags: ["wordplay"], season: 2026,
  },
  {
    id: "biz-in-the-pipeline",
    theme: "Things that are in the pipeline",
    words: ["Quotes still out", "Jobs bid", "A second location", "Orders placed", "Two new hires"],
    decoys: ["Things coming soon", "Plans in progress", "Future work"],
    tier: "hard", category: "business", tags: ["wordplay", "growth"], season: 2026,
  },
  {
    id: "biz-kicked-down-road",
    theme: "Things that get kicked down the road",
    words: ["A hard talk", "New software", "The price increase", "The roof", "The lease decision"],
    decoys: ["Things owners avoid", "Next year's problems", "Delayed maintenance"],
    tier: "hard", category: "business", tags: ["wordplay", "judgment"], season: 2026,
  },
  {
    id: "biz-shop-around",
    theme: "Things owners shop around for",
    words: ["Quotes", "Suppliers", "A location", "A loan", "Insurance"],
    decoys: ["Things you compare", "Big purchases", "Things with paperwork"],
    tier: "hard", category: "business", tags: ["wordplay", "money"], season: 2026,
  },
  // ── General · Easy ──────────────────────────────────────────────
  {
    id: "gen-junk-drawer",
    theme: "Things in a junk drawer",
    words: ["Dead batteries", "Rubber bands", "A mystery key", "Tape", "Scissors"],
    decoys: ["Things in a glove box", "Things in a purse", "Kitchen supplies"],
    tier: "easy", category: "general", tags: ["home"], season: 2026,
  },
  {
    id: "gen-melt",
    theme: "Things that melt",
    words: ["Snow", "Butter", "A candle", "Ice", "Ice cream"],
    decoys: ["Things that freeze", "Summer treats", "Things in a freezer"],
    tier: "easy", category: "general", tags: ["everyday"], season: 2026,
  },
  {
    id: "gen-teeth",
    theme: "Things with teeth",
    words: ["A gear", "A zipper", "A comb", "A saw", "Grandpa's grin"],
    decoys: ["Things that bite", "Tools", "Things with points"],
    tier: "easy", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-before-bed",
    theme: "Things done before bed",
    words: ["Lock the door", "Set the alarm", "Charge the phone", "Brush your teeth", "One last look at tomorrow"],
    decoys: ["Morning routines", "Things done in the bathroom", "Nightly chores"],
    tier: "easy", category: "general", tags: ["routine"], season: 2026,
  },
  {
    id: "gen-birthday-party",
    theme: "Things at a birthday party",
    words: ["Balloons", "Presents", "Candles", "Singing", "Cake"],
    decoys: ["Things at a wedding", "Party supplies", "Things kids love"],
    tier: "easy", category: "general", tags: ["celebration"], season: 2026,
  },
  {
    id: "gen-bounce",
    theme: "Things that bounce",
    words: ["A check", "A kangaroo", "A spring", "A basketball", "A rubber ball"],
    decoys: ["Things that roll", "Things kids play with", "Things in a gym"],
    tier: "easy", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-picnic",
    theme: "Things at a picnic",
    words: ["Ants", "A blanket", "Sandwiches", "A cooler", "Lemonade"],
    decoys: ["Things at the beach", "Things in a park", "Summer foods"],
    tier: "easy", category: "general", tags: ["outdoors"], season: 2026,
  },
  {
    id: "gen-has-a-ring",
    theme: "Things with a ring",
    words: ["An onion", "A tree", "A bell", "A phone call", "A wedding band"],
    decoys: ["Things that are round", "Things that make noise", "Jewelry"],
    tier: "easy", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-catch",
    theme: "Things you can catch",
    words: ["A cold", "A ball", "A fish", "A bus", "Someone's eye"],
    decoys: ["Things you can throw", "Things that spread", "Things at a lake"],
    tier: "easy", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-sticky",
    theme: "Things that are sticky",
    words: ["A note on the fridge", "Honey", "Glue", "A toddler's hands", "Tape"],
    decoys: ["Things that are sweet", "Things in a craft box", "Things kids touch"],
    tier: "easy", category: "general", tags: ["everyday"], season: 2026,
  },
  // ── General · Standard ──────────────────────────────────────────
  {
    id: "gen-better-with-age",
    theme: "Things that improve with age",
    words: ["A cast iron pan", "Jeans", "A friendship", "Cheese", "Wine"],
    decoys: ["Things that expire", "Things worth keeping", "Antiques"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-break",
    theme: "Things you can break",
    words: ["A habit", "The ice", "A sweat", "A record", "An egg"],
    decoys: ["Things you can make", "Things that crack", "Morning things"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-has-a-head",
    theme: "Things with a head",
    words: ["A nail", "A match", "A beer", "A bed", "A lettuce"],
    decoys: ["Things with a point", "Things in charge", "Things that lead"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-run",
    theme: "Things you can run",
    words: ["An errand", "A bath", "A tab at the bar", "A mile", "A small business"],
    decoys: ["Things you can walk", "Things you can drive", "Daily tasks"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-hold-water",
    theme: "Things that hold water",
    words: ["A sponge", "A bucket", "A good argument", "A dam", "A water bottle"],
    decoys: ["Things that leak", "Things at a lake", "Containers"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-in-a-deck",
    theme: "Things found in a deck",
    words: ["Lounge chairs", "A captain", "A shuffle", "A joker", "Fifty-two cards"],
    decoys: ["Things on a boat", "Things at game night", "Things made of wood"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-plant",
    theme: "Things you can plant",
    words: ["An idea", "A flag", "Your feet firmly", "A garden", "A seed"],
    decoys: ["Things you can grow", "Things you can bury", "Spring tasks"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-pairs",
    theme: "Things that come in pairs",
    words: ["Headphones", "Scissors", "Twins", "Socks", "Shoes"],
    decoys: ["Things you wear", "Things that get lost one at a time", "Things in a drawer"],
    tier: "standard", category: "general", tags: ["everyday"], season: 2026,
  },
  {
    id: "gen-light",
    theme: "Things you light",
    words: ["A grill", "A fireplace", "A candle", "A campfire", "A stove burner"],
    decoys: ["Things that glow", "Things that burn", "Evening things"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-spin",
    theme: "Things that spin",
    words: ["A dryer", "A record", "A ceiling fan", "A top", "A washing machine"],
    decoys: ["Things that hum", "Appliances", "Things that go around"],
    tier: "standard", category: "general", tags: ["everyday"], season: 2026,
  },
  {
    id: "gen-sign",
    theme: "Things you sign",
    words: ["A birthday card", "A petition", "A check", "A lease", "A contract"],
    decoys: ["Things you mail", "Things you write", "Paperwork"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-in-minutes",
    theme: "Things measured in minutes",
    words: ["A song", "A nap", "A commute", "A meeting", "A hard-boiled egg"],
    decoys: ["Things measured in hours", "Short things", "Things on a timer"],
    tier: "standard", category: "general", tags: ["time"], season: 2026,
  },
  {
    id: "gen-whistle",
    theme: "Things that whistle",
    words: ["The wind", "A train", "A referee", "A kettle", "A happy tune"],
    decoys: ["Things that sing", "Things that steam", "Noisy things"],
    tier: "standard", category: "general", tags: ["senses"], season: 2026,
  },
  {
    id: "gen-fold",
    theme: "Things you can fold",
    words: ["A chair", "A map", "Laundry", "A letter", "Your arms"],
    decoys: ["Things you can hang", "Things made of paper", "Chores"],
    tier: "standard", category: "general", tags: ["wordplay"], season: 2026,
  },
  // ── General · Hard ──────────────────────────────────────────────
  {
    id: "gen-follow-fire",
    theme: "Words that follow the word fire",
    words: ["Fly", "Drill", "Place", "Works", "Truck"],
    decoys: ["Words that follow the word water", "Things at a station", "Emergency words"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-pitched",
    theme: "Things that can be pitched",
    words: ["A fit", "A tent", "An idea", "A product", "A fastball"],
    decoys: ["Things you can throw", "Things you can sell", "Things at a campsite"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-drawn",
    theme: "Things that can be drawn",
    words: ["A conclusion", "A crowd", "A curtain", "A bath", "A picture"],
    decoys: ["Things you can paint", "Things you can pull", "Things in a frame"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-left",
    theme: "Things that can be left",
    words: ["A mark", "The porch light on", "A tip", "A message", "Overs for tomorrow"],
    decoys: ["Things you can send", "Things forgotten", "Things at a restaurant"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-go-cold",
    theme: "Things that go cold",
    words: ["A trail", "A case at the office", "Feet before a speech", "Coffee left on the counter", "A shoulder from an old friend"],
    decoys: ["Things that cool down", "Things forgotten", "Winter things"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-has-a-line",
    theme: "Things with a line",
    words: ["A face", "A fishing rod", "A poem", "A phone", "The horizon"],
    decoys: ["Things with a point", "Things that are straight", "Things you wait in"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-tied",
    theme: "Things that can be tied",
    words: ["A stomach in knots", "A game", "A score", "Shoes", "A knot"],
    decoys: ["Things that can be bound", "Things with laces", "Things at the end"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  {
    id: "gen-set",
    theme: "Things that are set",
    words: ["In stone", "A trap", "A date", "A record", "The table for dinner"],
    decoys: ["Things that are ready", "Things you can place", "Things that are fixed"],
    tier: "hard", category: "general", tags: ["wordplay"], season: 2026,
  },
  // ── Seasonal · Easy (dealt in-window, ahead of the rotation) ────
  {
    id: "sea-christmas-a",
    theme: "Things at Christmas",
    words: ["Carolers", "Wrapping paper", "Cookies left out", "A tree with lights", "Stockings"],
    decoys: ["Things in December", "Things at a winter fair", "Things at a birthday"],
    tier: "easy", category: "seasonal", tags: ["holiday", "christmas"], season: 2026,
    window: { start: "12-24", end: "12-26", day: "12-25", label: "Christmas" },
  },
  {
    id: "sea-christmas-b",
    theme: "More things at Christmas",
    words: ["Tinsel", "Eggnog", "The nice list", "Reindeer", "Midnight Mass"],
    decoys: ["Things at the North Pole", "Winter treats", "Things in a parade"],
    tier: "easy", category: "seasonal", tags: ["holiday", "christmas"], season: 2026,
    window: { start: "12-24", end: "12-26", day: "12-26", label: "Christmas" },
  },
  {
    id: "sea-thanksgiving",
    theme: "Things at Thanksgiving",
    words: ["A wishbone", "The kids' table", "Gravy on everything", "Leftovers for days", "Turkey"],
    decoys: ["Things at Sunday dinner", "Things in November", "Things at a feast"],
    tier: "easy", category: "seasonal", tags: ["holiday", "thanksgiving"], season: 2026,
    window: { start: "11-25", end: "11-28", day: "11-26", label: "Thanksgiving" },
  },
  {
    id: "sea-july-fourth",
    theme: "Things on the Fourth of July",
    words: ["Sparklers", "A parade down Main Street", "Red white and blue", "A backyard cookout", "Fireworks"],
    decoys: ["Things in summer", "Things at a fair", "Things at a birthday party"],
    tier: "easy", category: "seasonal", tags: ["holiday", "independence day"], season: 2026,
    window: { start: "07-03", end: "07-05", day: "07-04", label: "Independence Day" },
  },
  {
    id: "sea-halloween",
    theme: "Things at Halloween",
    words: ["A haunted house", "Carved pumpkins", "Candy by the handful", "Costumes", "Trick-or-treating"],
    decoys: ["Things in October", "Things at a carnival", "Things kids collect"],
    tier: "easy", category: "seasonal", tags: ["holiday", "halloween"], season: 2026,
    window: { start: "10-30", end: "10-31", day: "10-31", label: "Halloween" },
  },
  {
    id: "sea-valentines",
    theme: "Things on Valentine's Day",
    words: ["A hard-to-get reservation", "Chocolates", "Roses", "A card with a poem", "Hearts"],
    decoys: ["Things on an anniversary", "Things at a wedding", "Things that are red"],
    tier: "easy", category: "seasonal", tags: ["holiday", "valentines"], season: 2026,
    window: { start: "02-13", end: "02-14", day: "02-14", label: "Valentine's Day" },
  },
  {
    id: "sea-new-year",
    theme: "Things at New Year",
    words: ["Confetti", "A toast at midnight", "Resolutions", "A countdown", "A fresh start"],
    decoys: ["Things at a party", "Things in January", "Things you promise"],
    tier: "easy", category: "seasonal", tags: ["holiday", "new year"], season: 2026,
    window: { start: "01-01", end: "01-02", day: "01-01", label: "New Year" },
  },
  {
    id: "sea-tax-day",
    theme: "Things at tax time",
    words: ["A shoebox of receipts", "Forms everywhere", "A refund daydream", "The April deadline", "Tax Day"],
    decoys: ["Things at year end", "Things at the bank", "Paperwork season"],
    tier: "easy", category: "seasonal", tags: ["holiday", "tax day"], season: 2026,
    window: { start: "04-13", end: "04-15", day: "04-15", label: "Tax Day" },
  },
  {
    id: "sea-mothers-day",
    theme: "Things on Mother's Day",
    words: ["A phone call", "Brunch reservations", "Flowers", "A card in the mail", "Mom's favorite cake"],
    decoys: ["Things on a birthday", "Things in May", "Things for grandma"],
    tier: "easy", category: "seasonal", tags: ["holiday", "mothers day"], season: 2026,
    window: { start: "05-09", end: "05-10", day: "05-10", label: "Mother's Day" },
  },
  {
    id: "sea-fathers-day",
    theme: "Things on Father's Day",
    words: ["A new tie", "Tools he chose himself", "A card", "The grill lit early", "A nap in his chair"],
    decoys: ["Things in June", "Things on a birthday", "Gifts for grandpa"],
    tier: "easy", category: "seasonal", tags: ["holiday", "fathers day"], season: 2026,
    window: { start: "06-20", end: "06-21", day: "06-21", label: "Father's Day" },
  },
  {
    id: "sea-back-to-school",
    theme: "Things at back-to-school time",
    words: ["A supply list", "First-day photos", "Early bedtimes", "New shoes", "A new backpack"],
    decoys: ["Things in September", "Things at a store sale", "Things kids dread and love"],
    tier: "easy", category: "seasonal", tags: ["holiday", "back to school"], season: 2026,
    window: { start: "08-24", end: "09-01", day: "08-24", label: "Back to School" },
  },
  {
    id: "sea-labor-day",
    theme: "Things at Labor Day",
    words: ["End-of-summer sales", "One more beach day", "A day off work", "The last cookout", "Summer's goodbye"],
    decoys: ["Things in September", "Things at a picnic", "Things at summer's end"],
    tier: "easy", category: "seasonal", tags: ["holiday", "labor day"], season: 2026,
    window: { start: "09-05", end: "09-07", day: "09-07", label: "Labor Day" },
  },
];
