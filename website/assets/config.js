/* =============================================================
   SITE SETTINGS: edit this one file to make the site yours.
   Prices, plans, payment keys and contact links all live here.
   ============================================================= */
window.SITE = {
  brand: "BrightPath Academy",

  // Payments
  currency: "NGN",          // NGN, GHS, KES, ZAR or USD (as your Paystack account allows)
  currencySymbol: "₦",
  // Paste your Paystack PUBLIC key (starts with pk_live_ or pk_test_).
  // Leave empty to run the checkout in demo mode.
  paystackPublicKey: "",

  // Links
  youtube: "https://www.youtube.com/@brightpathacademy",
  whatsappNumber: "2348000000000",                         // international format, no "+"
  whatsappGroupLink: "https://chat.whatsapp.com/your-invite-code",
  email: "hello@brightpathacademy.com",

  // Plans shown on the pricing section and the checkout page.
  // paymentLink is optional: a Paystack / Selar / Flutterwave payment-page URL.
  // It is used only when paystackPublicKey above is empty.
  plans: [
    {
      id: "starter",
      name: "Starter",
      price: 5000,
      tagline: "Self-study pack for focused learners",
      features: [
        "Past questions e-book (PDF), 2015 to 2025",
        "Step-by-step worked answers",
        "Exam timetable and study planner",
        "Lifetime access to downloads"
      ],
      paymentLink: ""
    },
    {
      id: "pro",
      name: "Pro",
      price: 15000,
      popular: true,
      tagline: "Full video course plus live classes",
      features: [
        "Everything in Starter",
        "60+ video lessons (Maths, English, Sciences)",
        "Weekly live class in our WhatsApp group",
        "Topic quizzes with instant marking",
        "Mock exam under real exam timing"
      ],
      paymentLink: ""
    },
    {
      id: "vip",
      name: "VIP Coaching",
      price: 35000,
      tagline: "Personal coaching until exam day",
      features: [
        "Everything in Pro",
        "4 one-on-one sessions (45 mins each)",
        "Personal study plan for your weak topics",
        "Direct WhatsApp access to your tutor",
        "Progress report for parents"
      ],
      paymentLink: ""
    }
  ]
};
