/* ==========================================================================
   INVITATION SETTINGS — edit this file to customise the whole website.
   You normally never need to touch index.html, styles.css or script.js.
   ========================================================================== */
window.INVITE = {

  /* ---------- Look & feel ----------
     theme: "rose" | "emerald" | "burgundy" | "navy"
     or a custom palette:
       { primary:"#8a3450", primaryDark:"#5e1f35", accent:"#c9a15a", paper:"#fff7f4",
         sky:["#4a3b63","#a2678b","#e8a1a0","#fbd9c4"] }   // sky = hero dusk gradient, top to bottom */
  theme: "rose",

  /* Turn parts of the site on/off */
  features: {
    intro: true,          // sliding-door welcome screen with gold burst
    petals: true,         // falling petals
    birds: true,          // birds flying across the hero
    sparkle: true,        // floating gold particles
    scratch: true,        // scratch-to-reveal surprise card
    moments: true,        // blessings carousel
    countdown: true,
    gallery: true,        // only shows if `photos` below has pictures
    rsvpForm: true,       // guest message form (sent to your Gmail)
    share: true,          // WhatsApp / copy-link buttons
    languageToggle: true  // English <-> Urdu headings
  },

  /* ---------- The couple ---------- */
  couple: {
    first: "Nadir",
    second: "Afroz",
    groomFull: "Md. Badiuddin Nadir Siddique",
    brideFull: "Afroz Yasmin",
    brideFamily: "D/o Md. Feroz, 28B, Mcleod Street, Kolkata-700017",
    monogram: "monogram.png"
  },

  /* ---------- Hosts / family ---------- */
  hosts: {
    name: "Mrs. Rehana Siddique",
    relation: "W/o Late Md. Kalam Siddique",
    complimentsAddress: ["“Akash Apartment”", "55/A Harekrishna Konar Road (Beniapukur)", "Kolkata-700014"],
    rsvpLine: "All Relatives & Friends",
    phone: "9330372028"
  },

  /* ---------- Wording ---------- */
  text: {
    bismillahArabic: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
    bismillahEnglish: "In the name of Allah, the most beneficent and merciful",
    heroLine: "With hearts full of joy, we invite you to celebrate the wedding of",
    heroDateLine: "24 · 12 · 2026  ·  Kolkata",
    heroTag: "We can’t wait to celebrate with you ♥",
    invitationIntro: "requests the pleasure of your company to bless the couple on the auspicious occasion of the wedding of their beloved son",
    invitationOutro: "Your presence and duas will make our joy complete. Insha-Allah.",
    guestMessage: "Your presence and duas will make this celebration truly complete. Please join us, bless the couple, and share in our joy as Nadir & Afroz begin their life together. Leave us a few words — we’ll treasure every one.",
    footerTagline: "Come as you are — leave with beautiful memories.",
    shareText: "You are warmly invited to the wedding celebrations of Nadir & Afroz — 24th & 27th December 2026, Kolkata."
  },

  /* ---------- Countdown ----------
     id of the event (below) the countdown runs to */
  countdownTo: "nikah",

  /* ---------- Scratch-to-reveal card ---------- */
  scratch: {
    hint: "Scratch the card with your finger or cursor ✦",
    lines: [
      { text: "Save the date", style: "eyebrow" },
      { text: "24 · 12 · 2026", style: "big" },
      { text: "Nikah Ceremony · 8:00 PM", style: "mid" },
      { text: "Calcutta Boating & Hotel Resorts", style: "small" },
      { text: "Walima · 27th December · Ojas Banquet Hall", style: "small" }
    ]
  },

  /* ---------- Blessings carousel (add, remove or reword slides) ---------- */
  moments: [
    { icon: "heart", title: "Faith & Love", text: "A union blessed by our families and sealed with prayer." },
    { icon: "rings", title: "Two Souls, One Promise", text: "Made before the people we love most." },
    { icon: "star",  title: "A New Chapter", text: "Celebrations, laughter and a lifetime beginning together." }
  ],

  /* ---------- Venues ----------
     mapQuery is what Google Maps searches for. Add the street address to
     make it more accurate (e.g. for Calcutta Boating & Hotel Resorts). */
  venues: {
    boating: {
      name: "Calcutta Boating & Hotel Resorts",
      address: ["Kolkata, West Bengal"],
      mapQuery: "Calcutta Boating & Hotel Resorts Kolkata"
    },
    ojas: {
      name: "Ojas Banquet Hall",
      address: ["3rd Floor, Haute Street, Mahindra Showroom Building,", "Topsia Road, 86A, JBS Haldane Avenue,", "Seal Lane, Topsia, Kolkata-700046"],
      mapQuery: "Ojas Banquet Hall Topsia Road Kolkata 700046"
    }
  },

  /* ---------- Programme ----------
     start: used for the calendar file + countdown (India time, +05:30)
     timeText: what guests read on the card
     details: extra lines under the time
     venue: key from `venues` above (leave out if there is no venue yet)
     rsvp: show this event as a checkbox in the message form */
  events: [
    {
      id: "haldi",
      title: "Haldi",
      start: "2026-12-22T19:00:00+05:30",
      timeText: "7:00 PM onwards",
      note: "A joyful, golden evening to begin the celebrations.",
      durationHours: 3,
      rsvp: true
    },
    {
      id: "milad",
      title: "Milad-un-Nabi",
      start: "2026-12-23T20:00:00+05:30",
      timeText: "After Namaz-e-Isha",
      note: "An evening of prayer, blessings and remembrance.",
      durationHours: 2,
      rsvp: true
    },
    {
      id: "nikah",
      title: "Nikah Ceremony",
      subtitle: "Barat",
      start: "2026-12-24T20:00:00+05:30",
      timeText: "Nikah at 8:00 PM",
      details: ["Departure of Barat  ·  7:00 PM onwards", "Nikah  ·  8:00 PM onwards", "Dinner  ·  9:00 PM onwards"],
      note: "The sacred vows that unite Nadir & Afroz.",
      venue: "boating",
      durationHours: 5,
      featured: true,
      rsvp: true
    },
    {
      id: "walima",
      title: "Dawat-e-Walima",
      subtitle: "Reception",
      start: "2026-12-27T20:00:00+05:30",
      timeText: "Dinner from 8:00 PM onwards",
      note: "An evening to celebrate and bless the newly wed couple.",
      venue: "ojas",
      durationHours: 4,
      featured: true,
      rsvp: true
    }
  ],

  /* ---------- Guest messages → your Gmail ----------
     1. Put your Gmail below.
     2. Publish the site, open it and send ONE test message.
     3. FormSubmit emails you an activation link — click it. Done.
     (Optional: after activating, replace the address with the private
      random code FormSubmit gives you, so your email isn't visible.) */
  email: "mdbadiuddinnadir@gmail.com",
  form: {
    subject: "New wish for Nadir & Afroz's wedding 💌",
    maxGuests: 6
  },

  /* ---------- Optional extras ---------- */
  photos: [
    // { src: "photos/one.jpg", caption: "Nadir & Afroz" },
  ],
  music: "audio/song.mp3" // e.g. "audio/nasheed.mp3" — starts when the guest taps "open"
};
