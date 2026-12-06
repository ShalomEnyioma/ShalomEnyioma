# BrightPath Academy: landing page + payment page

A simple, fast website for an education YouTube channel. It lets viewers **pay for a course before the channel is monetized**.

| Page | What it does |
|---|---|
| `index.html` | Landing page: hero, how it works, about the tutor, what's inside, pricing, reviews, FAQ, contact |
| `checkout.html` | Payment page: choose a plan, enter details, pay with Paystack |
| `thank-you.html` | After payment: join the WhatsApp group, check email, book a session (VIP) |

No coding tools are needed. It's plain HTML/CSS/JS, so you can open `index.html` in a browser to preview it.

---

## 1. Make it yours (5 minutes)

Open **`assets/config.js`** and change:

- `brand`: your academy or channel name
- `youtube`, `whatsappNumber`, `whatsappGroupLink`, `email`
- `plans`: names, prices and what's included. The pricing section and checkout update automatically.

Then in **`index.html`**, change:
- The tutor intro ("Hi, I'm Ada…") to your name and story
- The logo text `Bright<b>Path</b>` (appears 2 times)
- **Your photo:** put `tutor.jpg` in `assets/`, then replace `<div class="initials"><span>AO</span></div>` with `<img src="assets/tutor.jpg" alt="Your name">`
- **Reviews:** the three cards are marked *Sample review*. Replace them with real student reviews and remove the `sample-tag` line, or delete the section until you have real reviews. Never publish made-up reviews.
- The numbers (60+ lessons, 1,000+ questions, 4 subjects): keep them true to what your course really includes.

## 2. Turn on real payments (Paystack)

1. Create a free account at paystack.com and complete business verification.
2. Go to **Settings → API Keys & Webhooks** and copy your **Public key** (`pk_live_...`).
   Use the `pk_test_...` key first to try it with test cards.
3. Paste it into `paystackPublicKey` in `assets/config.js`.

Done. The "Pay now" button now opens the secure Paystack popup (card, bank transfer, USSD). Paystack emails the buyer a receipt, and you'll see every sale in your Paystack dashboard, including the student's name, plan and WhatsApp number.

**No Paystack yet?** Leave the key empty and paste a payment-page link (from Paystack, Selar or Flutterwave) into each plan's `paymentLink`. The button will send buyers there.

**Neither set?** The checkout runs in **demo mode** and takes no money. That's useful for showing the flow.

> Never put your **secret** key (`sk_...`) in this website. Only the public key goes here.

## 3. Put it online (free)

**Netlify (easiest):** go to app.netlify.com/drop and drag the `website` folder onto the page. You get a live link in seconds, and you can add your own domain later.

**GitHub Pages:** push this folder to a repo, then go to Settings → Pages and deploy from the branch.

## 4. Use it on YouTube

- Put the link in the **first line of every video description**: "📚 Join the full course: yourlink.com"
- **Pin a comment** with the link on every video
- Add it to your **channel banner links** and the **About** section
- Say it in the video: "the link is in the description"

## Good to know

- The thank-you page shows the WhatsApp group link. Anyone who has the page URL could see it, so approve each new member in the group (check them against your Paystack sales). For digital downloads, you can also use Paystack's or Selar's built-in product delivery.
- Colours are in `assets/style.css` at the top (`--teal`, `--orange`).
