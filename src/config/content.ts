export const CONTENT = {
  brand: {
    name: "VOLTFORGE",
    tagline: "Forge Your Voltage.",
    subtagline: "Raw iron and high-energy training built for serious strength.",
    concept: "Where heavy metal meets electric energy. Built for athletes who want real results.",
    location: "Flagship Studio, India",
    address: "Forge Tower 01, Cyber Grid District, Bengaluru, India",
    hours: {
      weekday: "Mon - Sat: 5:00 AM - 11:00 PM",
      weekend: "Sun: 7:00 AM - 8:00 PM"
    },
    ctaPrimary: "Claim Free Trial",
    ctaSecondary: "Explore Programs",
  },

  chapters: [
    {
      id: "strength",
      number: "01",
      title: "STRENGTH",
      subtitle: "HEAVY IRON",
      statement: "Lift heavy steel. Build unbreakable power and real muscle.",
      highlight: "Calibrated Olympic bars and heavy racks.",
      accent: "#C6FF00",
      accentName: "Volt Lime",
      stat: "2,500 KG",
      statLabel: "Rack Capacity"
    },
    {
      id: "power",
      number: "02",
      title: "POWER",
      subtitle: "EXPLOSIVE SPEED",
      statement: "Move fast under load. Explosive kettlebells and ballistic speed.",
      highlight: "Cast iron bells and plyo platforms.",
      accent: "#FF4D1A",
      accentName: "Ember Red",
      stat: "4.8 KW",
      statLabel: "Peak Output"
    },
    {
      id: "endurance",
      number: "03",
      title: "ENDURANCE",
      subtitle: "NON-STOP ENERGY",
      statement: "Keep moving when lungs burn. Heavy ropes and steady pace.",
      highlight: "Battle ropes and conditioning turf.",
      accent: "#E0FF4F",
      accentName: "High Voltage",
      stat: "94%",
      statLabel: "Target Heart Rate"
    }
  ],

  tunnelWords: [
    { text: "PUSH.", delay: 0 },
    { text: "PULL.", delay: 0.3 },
    { text: "REPEAT.", delay: 0.6 }
  ],

  stats: [
    { value: 5000, suffix: "+", label: "Members", desc: "Athletes training daily" },
    { value: 40, suffix: "", label: "Coaches", desc: "National champions and trainers" },
    { value: 25000, suffix: " SQ FT", label: "Gym Floor", desc: "Spacious training arena" },
    { value: 12, suffix: " YRS", label: "Legacy", desc: "Proven strength results" }
  ],

  programs: [
    {
      id: "strength-conditioning",
      title: "STRENGTH FORGE",
      category: "Barbell & Powerlifting",
      description: "Squat, bench, and deadlift with calibrated bars and expert cues.",
      tag: "CORE",
      intensity: "Heavy",
      duration: "75 Min",
      shaderType: "strength",
      color: "#C6FF00"
    },
    {
      id: "hiit-voltage",
      title: "VOLT HIIT",
      category: "Cardio Conditioning",
      description: "High-energy intervals with prowlers, bikes, and explosive bodyweight.",
      tag: "SWEAT",
      intensity: "Fast",
      duration: "50 Min",
      shaderType: "hiit",
      color: "#FF4D1A"
    },
    {
      id: "boxing-strike",
      title: "BOXING",
      category: "Combat Training",
      description: "Real punch technique, footwork drills, and heavy bag rounds.",
      tag: "COMBAT",
      intensity: "High",
      duration: "60 Min",
      shaderType: "boxing",
      color: "#FF9100"
    },
    {
      id: "flow-yoga",
      title: "MOBILITY YOGA",
      category: "Recovery & Flow",
      description: "Open tight hips, relieve stiff joints, and reset your breathing.",
      tag: "RESTORE",
      intensity: "Steady",
      duration: "60 Min",
      shaderType: "yoga",
      color: "#76FF03"
    },
    {
      id: "crossfit-hybrid",
      title: "HYBRID FORGE",
      category: "Cross Training",
      description: "Combine Olympic lifts, pull-ups, and timed conditioning circuits.",
      tag: "HYBRID",
      intensity: "Heavy",
      duration: "60 Min",
      shaderType: "crossfit",
      color: "#C6FF00"
    },
    {
      id: "personal-training",
      title: "1-ON-1 COACHING",
      category: "Personal Training",
      description: "Dedicated coach, custom workout plan, and focused nutrition guidance.",
      tag: "PRIVATE",
      intensity: "Custom",
      duration: "Custom",
      shaderType: "personal",
      color: "#FF4D1A"
    }
  ],

  /**
   * Trainer Profile Photos
   * Credits:
   * - Arjun 'The Anvil': Photo by Karsten Winegeart on Unsplash (https://unsplash.com/photos/oHG6Toc2Io8)
   * - Meera 'Voltage': Photo by Danielle Cerullo on Unsplash (https://unsplash.com/photos/CQfNt66_qYc)
   * - Kabir 'Ironhand': Photo by Attila Szabo on Unsplash (https://unsplash.com/photos/wU6wI7pQO8Y)
   * - Ananya 'Flow': Photo by Kike Vega on Unsplash (https://unsplash.com/photos/F2qh3yjz6Jk)
   */
  trainers: [
    {
      name: "Arjun 'The Anvil'",
      specialty: "Strength & Olympic Lifting",
      experience: "14 Years",
      philosophy: "Good form makes heavy weight move fast.",
      quote: "Good form makes heavy weight move fast.",
      accent: "#C6FF00",
      imageTag: "COACH-01",
      image: "/trainers/arjun-strength.webp",
      alt: "Arjun, strength coach, lifting a heavy Olympic barbell with chalk dust",
      creditName: "Karsten Winegeart",
      creditUrl: "https://unsplash.com/photos/oHG6Toc2Io8"
    },
    {
      name: "Meera 'Voltage'",
      specialty: "HIIT & Conditioning",
      experience: "9 Years",
      philosophy: "Find your rhythm and finish every round.",
      quote: "Find your rhythm and finish every round.",
      accent: "#FF4D1A",
      imageTag: "COACH-02",
      image: "/trainers/meera-hiit.webp",
      alt: "Meera, HIIT and conditioning coach, training with heavy battle ropes",
      creditName: "Danielle Cerullo",
      creditUrl: "https://unsplash.com/photos/CQfNt66_qYc"
    },
    {
      name: "Kabir 'Ironhand'",
      specialty: "Boxing & Fight Fitness",
      experience: "12 Years",
      philosophy: "Power starts from the feet up.",
      quote: "Power starts from the feet up.",
      accent: "#FF9100",
      imageTag: "COACH-03",
      image: "/trainers/kabir-boxing.webp",
      alt: "Kabir, boxing and fight fitness coach, in fighting stance with boxing gloves",
      creditName: "Attila Szabo",
      creditUrl: "https://unsplash.com/photos/wU6wI7pQO8Y"
    },
    {
      name: "Ananya 'Flow'",
      specialty: "Mobility & Recovery",
      experience: "10 Years",
      philosophy: "Move freely today so you can lift tomorrow.",
      quote: "Move freely today so you can lift tomorrow.",
      accent: "#76FF03",
      imageTag: "COACH-04",
      image: "/trainers/ananya-flow.webp",
      alt: "Ananya, mobility and recovery coach, performing functional yoga stretch",
      creditName: "Kike Vega",
      creditUrl: "https://unsplash.com/photos/F2qh3yjz6Jk"
    }
  ],

  testimonials: [
    {
      name: "Dev Patel",
      transformation: "-18 kg in 5 months",
      quote: "Lost 18 kg and added 60 kg to my deadlift. Best gym floor I have ever trained on.",
      rating: 5,
      tier: "Elite Member"
    },
    {
      name: "Rhea Sen",
      transformation: "+4.5 kg muscle",
      quote: "Clean equipment, focused energy, and zero waiting for squat racks.",
      rating: 5,
      tier: "Titan Member"
    },
    {
      name: "Vikram Malhotra",
      transformation: "210 kg deadlift",
      quote: "The coaches fixed my back form in two sessions. Bar speed feels effortless now.",
      rating: 5,
      tier: "Core Member"
    },
    {
      name: "Pooja Sharma",
      transformation: "-14% body fat",
      quote: "HIIT classes push you hard without burning you out. The lighting keeps you locked in.",
      rating: 5,
      tier: "Elite Member"
    },
    {
      name: "Zameer Khan",
      transformation: "Golden Gloves finalist",
      quote: "Legit boxing instruction. Real sparring prep and serious stamina work.",
      rating: 5,
      tier: "Titan Member"
    },
    {
      name: "Tara Chawla",
      transformation: "Zero shoulder pain",
      quote: "Mobility sessions fixed my desk posture. I can press overhead without pain again.",
      rating: 5,
      tier: "Elite Member"
    }
  ],

  pricing: [
    {
      id: "core",
      name: "Core",
      tagline: "Gym Floor Access",
      price: "1,999",
      period: "INR / month",
      featured: false,
      features: [
        "Full access to 25,000 sq ft gym floor",
        "Eleiko calibrated bars and dumbbell area",
        "Locker rooms with Finnish sauna",
        "Free cold plunge pool access",
        "Workout tracking mobile app"
      ],
      cta: "Join Core"
    },
    {
      id: "elite",
      name: "Elite",
      tagline: "All Classes Included",
      price: "3,499",
      period: "INR / month",
      featured: true,
      badge: "MOST POPULAR",
      features: [
        "Everything in Core",
        "Unlimited HIIT, Boxing, and Yoga classes",
        "Monthly body composition scans",
        "Infrared sauna and recovery lounge",
        "4 free guest passes every month",
        "Priority spot booking in classes"
      ],
      cta: "Claim Elite Trial"
    },
    {
      id: "titan",
      name: "Titan",
      tagline: "VIP Coaching Access",
      price: "5,999",
      period: "INR / month",
      featured: false,
      features: [
        "Everything in Elite",
        "4 monthly sessions with master coach",
        "Personalized nutrition plan",
        "Private lifting suite access",
        "24/7 keycard entry to all areas",
        "Unlimited guest access"
      ],
      cta: "Join Titan"
    }
  ],

  transformationComparison: {
    title: "REAL RESULTS",
    subtitle: "Drag the slider to see four months of progress.",
    beforeLabel: "Day 0 — Start",
    afterLabel: "Day 120 — Forged",
    metrics: [
      { label: "Muscle Gained", val: "+5.8 kg" },
      { label: "Body Fat", val: "-38%" },
      { label: "Resting Heart Rate", val: "-14 BPM" },
      { label: "Lifting Strength", val: "+42%" }
    ]
  }
} as const;
