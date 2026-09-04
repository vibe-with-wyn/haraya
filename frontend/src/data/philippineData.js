// Verified Philippine Hotlines, Legal Frameworks & VAW Desk Protocols
export const PHILIPPINE_HOTLINES = [
  {
    id: "hotline-911",
    name: "National Emergency Hotline (Alagang 911)",
    category: "EMERGENCY",
    phone: "911",
    description: "24/7 National Emergency Hotline for immediate police, medical, and rescue assistance.",
    badge: "24/7 National",
    color: "#d93025"
  },
  {
    id: "hotline-pnp-wcpc",
    name: "PNP Women & Children Protection Center (WCPC)",
    category: "POLICE",
    phone: "177",
    altPhone: "0919-777-7377",
    description: "Specialized Philippine National Police division handling violence against women, domestic abuse, and cyber harassment.",
    badge: "PNP Anti-VAWC",
    color: "#1a73e8"
  },
  {
    id: "hotline-dswd-1343",
    name: "DSWD Crisis Intervention Hotline",
    category: "SOCIAL_WELFARE",
    phone: "1343",
    altPhone: "(02) 8931-8101",
    description: "Department of Social Welfare and Development hotline for anti-trafficking, crisis intervention, and temporary shelter.",
    badge: "DSWD 24/7",
    color: "#1e8e3e"
  },
  {
    id: "hotline-pao",
    name: "Public Attorney's Office (PAO) Legal Aid",
    category: "LEGAL_AID",
    phone: "(02) 8929-9436",
    altPhone: "(02) 8929-9010",
    description: "Free legal advice and courtroom representation for indigent victims filing BPO, TPO, PPO, or criminal complaints under RA 9262/RA 11313.",
    badge: "Free Legal Aid",
    color: "#7a5400"
  },
  {
    id: "hotline-nbi-cyber",
    name: "NBI Cybercrime Division (NBI-CCD)",
    category: "CYBERCRIME",
    phone: "(02) 8523-8231",
    altPhone: "0917-840-0624",
    description: "National Bureau of Investigation division investigating sextortion, non-consensual image uploads (RA 9995), and online hacking (RA 10175).",
    badge: "Cyber Investigation",
    color: "#1a73e8"
  },
  {
    id: "hotline-pcw",
    name: "Philippine Commission on Women (PCW) IACVAWC",
    category: "ADVOCACY",
    phone: "0917-867-1907",
    altPhone: "0917-847-4818",
    description: "Inter-Agency Council on Violence Against Women and Their Children monitoring and referrals.",
    badge: "PCW Referral",
    color: "#9334e6"
  }
];

export const PHILIPPINE_LEGAL_STATUTES = [
  {
    actNumber: "RA 9262",
    title: "Anti-Violence Against Women and Their Children Act",
    year: "2004",
    summary: "Penalizes physical, sexual, psychological, and economic abuse against women and their children by an intimate partner (spouse, ex-partner, boyfriend/dating partner).",
    keyRemedies: [
      "Barangay Protection Order (BPO) - Issued by Punong Barangay within 24 hours (valid for 15 days).",
      "Temporary Protection Order (TPO) - Issued by Family Court within the day.",
      "Permanent Protection Order (PPO) - Issued upon court judgment."
    ],
    penalties: "Prision mayor to reclusion temporal (up to 20 years) plus mandatory psychological counselling."
  },
  {
    actNumber: "RA 11313",
    title: "Safe Spaces Act ('Bawal Bastos' Law)",
    year: "2019",
    summary: "Penalizes gender-based sexual harassment in public spaces, workplaces, educational institutions, and online spaces (cyber harassment, unwanted DMs, stalking).",
    keyRemedies: [
      "Online Gender-Based Sexual Harassment (OGBSH) complaints filed with PNP-ACG / NBI-CCD.",
      "Administrative sanctions for schools/workplaces with non-compliant Committee on Decorum and Investigation (CODI).",
      "Local LGU citations for catcalling and public harassment."
    ],
    penalties: "Fines ranging from ₱10,000 to ₱500,000 and imprisonment from 1 month to 6 years."
  },
  {
    actNumber: "RA 9995",
    title: "Anti-Photo and Video Voyeurism Act",
    year: "2009",
    summary: "Prohibits capturing, sharing, broadcasting, or publishing private photo/video of a person's intimate areas without consent, regardless of whether original capture was consensual.",
    keyRemedies: [
      "StopNCII.org digital hash generation to prevent distribution on Meta/TikTok.",
      "Immediate filing with PNP Anti-Cybercrime Group (PNP-ACG).",
      "Subpoena and preservation of IP addresses and chat transcripts."
    ],
    penalties: "Imprisonment of 3 to 7 years and a fine of ₱100,000 to ₱500,000."
  },
  {
    actNumber: "RA 10175",
    title: "Cybercrime Prevention Act",
    year: "2012",
    summary: "Covers cyber extortion (blackmail for money or additional media), unauthorized computer system access, and online libel.",
    keyRemedies: [
      "Preservation of digital financial trails (GCash/Maya extortion accounts).",
      "Application for Cybercrime Warrants (Warrant to Disclose Computer Data)."
    ],
    penalties: "One degree higher penalty than standard Revised Penal Code offenses."
  },
  {
    actNumber: "RA 10173",
    title: "Data Privacy Act of 2012",
    year: "2012",
    summary: "Protects sensitive personal information. Guarantees rights to privacy, anonymization, and confidentiality for crime victims.",
    keyRemedies: [
      "Local-first zero-knowledge encryption ensures no third party or cloud database can inspect victim evidence without authorization."
    ],
    penalties: "Civil and criminal liability for unauthorized disclosure."
  }
];

export const BPO_STEPS = [
  {
    step: 1,
    title: "Go to the Barangay Hall",
    description: "Visit the Barangay VAW Desk of the barangay where you currently reside, or where the violence occurred."
  },
  {
    step: 2,
    title: "Request a Barangay Protection Order (BPO)",
    description: "State that you are applying for an emergency BPO under Section 14 of RA 9262. Application is completely free of charge."
  },
  {
    step: 3,
    title: "Immediate 24-Hour Issuance",
    description: "The Punong Barangay (or authorized Kagawad) is legally mandated to issue the BPO on the exact day of application (within 24 hours) after ex parte review."
  },
  {
    step: 4,
    title: "Protection Terms",
    description: "The BPO legally orders the perpetrator to cease all physical harm, threats, harassment, and stay away from your residence for 15 days while you prepare court TPO/PPO."
  }
];
