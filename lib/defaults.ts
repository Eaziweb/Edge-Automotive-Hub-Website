import type { Faq, Review, Service, SiteSettings, Vehicle } from './types'

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'Edge Automotive Hub',
  brandSub: 'Service · Repair · Recovery',
  logo: '/images/logo.svg',
  tagline: 'Independent workshop. Dealer-level equipment. Straight answers.',
  announcement: 'Book online in under a minute — confirmed the same working day.',
  phone: '+1 (415) 555-0139',
  email: 'hello@edgeautomotivehub.com',
  address: '2140 Foundry Row, Unit 4, Riverton, CA 90210',
  hoursShort: 'Mon–Sat · 08:00–18:00',
  hours: 'Monday–Friday 08:00–18:00\nSaturday 08:00–14:00\nSunday Closed\nRoadside help answers 24/7',
  mapQuery: '2140 Foundry Row, Riverton, CA 90210',
  whatsapp: '14155550139',
  whatsappMessage:
    "Hello Edge Automotive Hub — I'd like to ask about a repair for my vehicle.",
  socials: {
    instagram: 'https://instagram.com/edgeautomotivehub',
    facebook: 'https://facebook.com/edgeautomotivehub',
    tiktok: 'https://tiktok.com/@edgeautomotivehub',
    x: 'https://x.com/edgeautohub',
    youtube: '',
  },
  emergencyPhone: '+1 (415) 555-0199',
  emergencyNote:
    'A real person answers, day or night. Flat tyres, flat batteries, fuel delivery, towing and roadside repairs.',
  hero: {
    eyebrow: 'Independent workshop · Est. 2012',
    thinLine: 'EVERY MILE,',
    thickLine: 'SHARPENED.',
    lead: 'Diagnostics, servicing and repairs handled by one accountable crew — quoted before we touch a bolt, and backed for 12 months.',
    image: '/images/hero-main.webp',
    detailImage: '/images/hero-detail.webp',
    badgeTitle: 'Our promise',
    badgeText: '12-month / 12,000-mile warranty on every repair, in writing.',
    ratingValue: '4.9',
    ratingNote: 'from 240+ verified owners',
  },
  marquee: [
    'Diagnostics & Electrical',
    'Engine Repairs',
    'Transmission & Drivetrain',
    'Brakes & Suspension',
    'AC & Climate Control',
    'Cooling, Fuel & Exhaust',
    'Tyres & Wheel Services',
    'Bodywork & Accident Repairs',
    'Inspection & Maintenance',
    '24/7 Emergency & Recovery',
  ],
  stats: [
    { value: '14', label: 'Years on the tools' },
    { value: '9,400+', label: 'Vehicles through the bay' },
    { value: '4.9/5', label: 'Average owner rating' },
    { value: '<1%', label: 'Comeback rate' },
  ],
  why: [
    {
      title: 'One crew, start to finish',
      body: 'The technician who diagnoses your car is the one who repairs it and signs it off. No handoffs, no lost notes.',
    },
    {
      title: 'The quote is the quote',
      body: 'We photograph and document anything we find, then call you before extra work begins. Nothing is added quietly.',
    },
    {
      title: 'Parts you can trace',
      body: 'OEM or equivalent-grade components only, with the part numbers and warranty written on your invoice.',
    },
    {
      title: 'Fixed on the first visit',
      body: 'Two lifts, dealer-level scan tools and a stocked parts room mean most jobs leave the same day they arrive.',
    },
  ],
  steps: [
    {
      title: 'Tell us what it is doing',
      body: 'Book a slot online or send a quote request with photos. Pick a service and a time that suits you.',
    },
    {
      title: 'We inspect and quote',
      body: 'A technician inspects the vehicle, sends photos and a fixed-price estimate before any work starts.',
    },
    {
      title: 'Repair, road test, handover',
      body: 'We carry out the work, road test the car and walk you through the invoice and warranty at collection.',
    },
  ],
  about: {
    title: 'A workshop built around the bit most garages skip.',
    body: [
      'Edge Automotive Hub started in 2012 with two bays, one lift and a simple frustration: nobody could tell the owner what was actually wrong with their car. Fourteen years later we run six bays, a dedicated diagnostics room and a recovery truck — and we still explain every job before we start it.',
      'Our technicians are trained across petrol, diesel, hybrid and electric platforms. We invest in the same diagnostic equipment the franchised dealers use, because guesswork is expensive for you and embarrassing for us.',
      'We are independent, which means we answer to you — not to a manufacturer quota. If a repair is not worth doing, we will tell you, show you why, and help you plan for what comes next.',
    ],
    image: '/images/workshop.webp',
    mission:
      'Clear diagnosis, honest pricing and repairs that hold — so the only thing you think about between services is the drive.',
  },
  cta: {
    title: 'Ready when you are.',
    body: 'Pick a slot online, request a quote, or call the workshop and speak to a technician — not a call centre.',
  },
  seo: {
    title: 'Edge Automotive Hub — Car Service, Repair & 24/7 Roadside Help',
    description:
      'Independent automotive workshop for diagnostics, engine repairs, brakes, tyres, servicing and 24/7 emergency roadside assistance. Book online, request a fixed quote, or call the team.',
  },
  booking: {
    openDays: [1, 2, 3, 4, 5, 6],
    openTime: '08:00',
    closeTime: '18:00',
    slotMinutes: 60,
    capacity: 2,
    leadHours: 2,
    note: 'Slots are held for 30 minutes while we confirm by phone or email.',
  },
  emergency: {
    intro:
      'Broken down, punctured or locked out? Tell us where you are and what has happened. Requests are checked the moment they land, and a dispatcher calls you straight back.',
    image: '/images/roadside.webp',
    types: [
      'Flat tyre',
      'Dead battery / jump-start',
      'Fuel delivery',
      'Towing / recovery',
      'Engine breakdown',
      'Lockout',
      'Accident recovery',
      'Other',
    ],
  },
  quote: {
    intro:
      'For work that needs eyes on the vehicle first, send us the details below. Add photos if you have them and we will come back with a fixed-price estimate — usually the same working day.',
  },
}

type SeedService = Omit<Service, 'id' | 'createdAt' | 'updatedAt' | 'slug'>

export const DEFAULT_SERVICES: SeedService[] = [
  {
    title: 'Diagnostics & Electrical',
    category: 'Diagnostics & Electrical',
    icon: 'diagnostics',
    summary:
      'Dealer-level fault-code reading, live data and wiring checks that find the actual cause before parts are replaced.',
    description: [
      "Warning lights rarely tell the whole story. We connect to your vehicle's modules, read stored and pending codes, then test the circuit or component in question under load — so you pay for a diagnosis, not a guess.",
      'From intermittent starting faults and parasitic battery drains to sensor failures, infotainment glitches and wiring repairs, our auto-electrician works to a clear diagnostic plan and talks you through what we find.',
    ],
    image: '/images/svc-diagnostics.webp',
    startingPrice: 'From $89',
    duration: '45–90 min',
    highlights: [
      'Full OBD-II and manufacturer-specific scan',
      'Live sensor and circuit testing',
      'Battery, alternator and starter testing',
      'Written fault report with photos',
    ],
    suitableFor: ['All makes and models', 'Petrol, diesel and hybrid', 'Modern EVs and plug-in hybrids'],
    featured: true,
    active: true,
    order: 1,
  },
  {
    title: 'Engine Repairs',
    category: 'Engine Repairs',
    icon: 'engine',
    summary:
      'From timing belts and head gaskets to full rebuilds, with compression and leak-down testing before anything is opened.',
    description: [
      'An engine problem is rarely fixed by the first part you guess at. We start with compression, leak-down and live-data tests to confirm where the fault is, then quote the repair that actually addresses it.',
      'Our bays handle timing chains and belts, head gasket failures, oil leaks, turbo faults, mounts and complete rebuilds. Every engine job ends with a road test, a fluid check and a written warranty.',
    ],
    image: '/images/svc-engine.webp',
    startingPrice: 'From $180',
    duration: '2–5 days',
    highlights: [
      'Compression and cylinder leak-down testing',
      'Timing belt and chain replacement',
      'Head gasket, turbo and oil-leak repairs',
      'Rebuilds with a written warranty',
    ],
    suitableFor: ['Petrol and diesel engines', 'Cars, SUVs and light commercials', 'Hybrid combustion engines'],
    featured: true,
    active: true,
    order: 2,
  },
  {
    title: 'Transmission & Drivetrain',
    category: 'Transmission & Drivetrain',
    icon: 'transmission',
    summary:
      'Automatic and manual gearbox service, clutch replacement, differential and driveshaft work — plus honest advice on repair versus replace.',
    description: [
      'Slipping gears, hard shifts or a growl that changes with speed are symptoms we see every week. We scan the transmission control module, check fluid condition, and inspect mounts, joints and driveshafts before recommending a path forward.',
      'We service automatic and dual-clutch gearboxes, replace clutches and flywheels, refurbish driveshafts and fit differentials. Where a rebuild is not economic, we tell you straight and help source a warranted replacement.',
    ],
    image: '/images/svc-transmission.webp',
    startingPrice: 'From $220',
    duration: '1–3 days',
    highlights: [
      'Gearbox and transmission control module scan',
      'Clutch and flywheel replacement',
      'Driveshaft, CV joint and differential repairs',
      'Transmission fluid and filter service',
    ],
    suitableFor: ['Automatic and manual gearboxes', 'Dual-clutch and CVT systems', 'AWD and RWD drivetrains'],
    featured: true,
    active: true,
    order: 3,
  },
  {
    title: 'Brakes & Suspension',
    category: 'Brakes & Suspension',
    icon: 'brakes',
    summary:
      'Pads, discs, calipers, bushes, shocks and springs fitted with torque-to-spec precision and a road test on every job.',
    description: [
      'Brakes are a safety system, not a parts swap. We measure disc thickness and runout, check calipers and brake fluid, and inspect every hose before replacing only what is worn.',
      'Suspension work covers shocks and springs, control arms, bushes, bearings, ball joints and alignment checks — the difference between a car that feels tired and one that feels new again.',
    ],
    image: '/images/svc-brakes.webp',
    startingPrice: 'From $129',
    duration: '1–3 hrs',
    highlights: [
      'Pads, discs and caliper replacement',
      'Brake fluid flush and bleeding',
      'Shocks, springs, bushes and ball joints',
      'Post-repair road test and safety check',
    ],
    suitableFor: ['All passenger cars and SUVs', 'Performance and heavy-duty setups', 'Light commercial vehicles'],
    featured: true,
    active: true,
    order: 4,
  },
  {
    title: 'AC & Climate Control',
    category: 'AC & Climate Control',
    icon: 'climate',
    summary:
      'Re-gas, leak detection, compressor and evaporator repairs, plus cabin filter changes that leave the vents smelling clean.',
    description: [
      'An air-conditioning system that blows warm is usually leaking, not empty. We dye-test and pressure-test for leaks, then repair the actual component before re-gassing to the manufacturer weight.',
      'We replace compressors, condensers and evaporators, sanitise the cabin system and fit activated-carbon filters. If a compressor is failing, we will show you the readings before recommending replacement.',
    ],
    image: '/images/svc-ac.webp',
    startingPrice: 'From $99',
    duration: '1–2 hrs',
    highlights: [
      'Leak detection and pressure testing',
      'Re-gas to manufacturer specification',
      'Compressor, condenser and evaporator repair',
      'Cabin filter replacement and sanitising',
    ],
    suitableFor: ['Cars and SUVs', 'Hybrid and electric heat-pump systems', 'Commercial vans'],
    featured: false,
    active: true,
    order: 5,
  },
  {
    title: 'Cooling, Fuel & Exhaust',
    category: 'Cooling, Fuel & Exhaust',
    icon: 'cooling',
    summary:
      'Radiators, water pumps, thermostats, injectors, fuel pumps and exhaust systems — keeping temperatures and emissions where they belong.',
    description: [
      'Overheating, poor fuel economy or a check-engine light can all trace back to the cooling, fuel or exhaust system. We pressure-test cooling systems and read fuel trims to find the true cause.',
      'We replace radiators, water pumps, thermostats and hoses, clean or replace injectors and fuel pumps, and fit exhaust sections and catalytic converters. Every job includes a coolant bleed and exhaust leak check.',
    ],
    image: '/images/svc-cooling.webp',
    startingPrice: 'From $95',
    duration: '1–3 hrs',
    highlights: [
      'Cooling system pressure test and flush',
      'Radiator, water pump and thermostat replacement',
      'Injector, fuel pump and line repairs',
      'Exhaust, catalytic converter and sensor work',
    ],
    suitableFor: ['Petrol, diesel and hybrid', 'Cars, utes and vans', 'Emissions-sensitive vehicles'],
    featured: false,
    active: true,
    order: 6,
  },
  {
    title: 'Tyres & Wheel Services',
    category: 'Tyres & Wheel Services',
    icon: 'tyres',
    summary:
      'Supply and fit of all major brands, wheel balancing, puncture repairs, alignment checks and seasonal changeovers.',
    description: [
      'We fit tyres from budget to premium brands, balanced on calibrated equipment and torqued by hand. Punctures are repaired to safety standards; anything in the sidewall is replaced, not plugged.',
      'Wheel services include balancing, rotation, alignment checks and valve replacements. Tell us how you drive and we will recommend a tread compound that suits it — not the most expensive one on the shelf.',
    ],
    image: '/images/svc-tyres.webp',
    startingPrice: 'From $45',
    duration: '30–60 min',
    highlights: [
      'All major tyre brands supplied and fitted',
      'Wheel balancing and rotation',
      'Puncture repair and valve replacement',
      'Alignment check and tyre pressure setup',
    ],
    suitableFor: ['Cars, SUVs and vans', 'Alloy and steel wheels', 'Run-flat and low-profile tyres'],
    featured: false,
    active: true,
    order: 7,
  },
  {
    title: 'Bodywork & Accident Repairs',
    category: 'Bodywork & Accident Repairs',
    icon: 'bodywork',
    summary:
      'Dent removal, panel repair, paint matching and insurance-approved accident work — photographed at check-in and signed off at handover.',
    description: [
      'From a car-park scuff to a multi-panel repair, we document every panel on arrival, agree the scope in writing and keep you updated as the work moves through the body shop.',
      'We handle dent removal, panel replacement, colour-matched refinishing, bumper and trim repairs, and accident recovery. Our paint booth mixes to your factory code and blends into neighbouring panels for an invisible finish.',
    ],
    image: '/images/svc-bodywork.webp',
    startingPrice: 'On assessment',
    duration: '1–5 days',
    highlights: [
      'Dent removal and panel repair',
      'Colour-matched paint and blending',
      'Bumper, trim and glass repairs',
      'Insurance-approved accident work',
    ],
    suitableFor: ['All makes and models', 'Private and fleet vehicles', 'Insurance and private work'],
    featured: false,
    active: true,
    order: 8,
  },
  {
    title: 'Inspection & Maintenance',
    category: 'Inspection & Maintenance',
    icon: 'inspection',
    summary:
      'Manufacturer-schedule servicing, pre-purchase inspections and roadworthy checks with a clear report you can act on.',
    description: [
      'Logbook servicing keeps your warranty intact and your car predictable. We follow the manufacturer schedule for your model and mileage, using oils and filters that meet the exact specification.',
      'Buying used? Our pre-purchase inspection covers mechanical, structural, electrical and road-test checks, with a photo report and a straight recommendation on whether to buy.',
    ],
    image: '/images/svc-inspection.webp',
    startingPrice: 'From $79',
    duration: '45–60 min',
    highlights: [
      'Logbook and manufacturer-schedule servicing',
      'Pre-purchase and roadworthy inspections',
      'Oil, filter, fluid and belt checks',
      'Written report with photos and priorities',
    ],
    suitableFor: ['New and used vehicles', 'Private and fleet servicing', 'All makes and models'],
    featured: false,
    active: true,
    order: 9,
  },
  {
    title: 'Emergency & Recovery',
    category: 'Emergency & Recovery',
    icon: 'emergency',
    summary:
      '24/7 roadside help for breakdowns, flat tyres, flat batteries and tows — a real person answers, and a technician is dispatched.',
    description: [
      'When something goes wrong at the roadside, call us or send an emergency request from this site. Our dispatcher confirms your location and the safest plan, then sends a technician or recovery truck.',
      'We cover jump-starts, tyre changes, fuel delivery, lockouts, minor roadside repairs and towing back to the workshop. If we can fix it where you are, we will — no unnecessary tow.',
    ],
    image: '/images/svc-emergency.webp',
    startingPrice: 'From $120 call-out',
    duration: '24/7 · typical 30–45 min',
    highlights: [
      '24/7 dispatcher, every day of the year',
      'Jump-start, tyre change and fuel delivery',
      'Roadside repairs and lockout help',
      'Recovery to our workshop or your home',
    ],
    suitableFor: ['All cars, SUVs and vans', 'Motorway and remote locations', 'Accident recovery'],
    featured: true,
    active: true,
    order: 10,
  },
]

type SeedVehicle = Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt' | 'slug'>

export const DEFAULT_VEHICLES: SeedVehicle[] = [
  {
    make: 'Toyota',
    model: 'Camry',
    bodyType: 'Sedan',
    yearFrom: 2015,
    yearTo: 2025,
    image: '/images/veh-sedan.webp',
    note: 'Hybrid and petrol drivetrains, full diagnostics support.',
    active: true,
    order: 1,
  },
  {
    make: 'Honda',
    model: 'CR-V',
    bodyType: 'SUV',
    yearFrom: 2012,
    yearTo: 2025,
    image: '/images/veh-suv.webp',
    note: 'AWD service, suspension and climate control specialist work.',
    active: true,
    order: 2,
  },
  {
    make: 'Ford',
    model: 'Ranger',
    bodyType: 'Pickup',
    yearFrom: 2016,
    yearTo: 2025,
    image: '/images/veh-pickup.webp',
    note: 'Diesel servicing, towing preparation and brake upgrades.',
    active: true,
    order: 3,
  },
  {
    make: 'Tesla',
    model: 'Model 3',
    bodyType: 'Electric',
    yearFrom: 2017,
    yearTo: 2025,
    image: '/images/veh-ev.webp',
    note: 'High-voltage trained technicians, tyres and suspension.',
    active: true,
    order: 4,
  },
  {
    make: 'Volkswagen',
    model: 'Golf',
    bodyType: 'Hatchback',
    yearFrom: 2013,
    yearTo: 2024,
    image: '/images/veh-hatch.webp',
    note: 'DSG servicing, timing chains and electrical diagnostics.',
    active: true,
    order: 5,
  },
  {
    make: 'Mercedes-Benz',
    model: 'Sprinter',
    bodyType: 'Van',
    yearFrom: 2014,
    yearTo: 2025,
    image: '/images/veh-van.webp',
    note: 'Fleet servicing, brakes, turbo and emissions repairs.',
    active: true,
    order: 6,
  },
]

type SeedReview = Omit<Review, 'id' | 'createdAt' | 'updatedAt'>

export const DEFAULT_REVIEWS: SeedReview[] = [
  {
    name: 'Maya R.',
    vehicle: 'Toyota Camry',
    service: 'Brakes & Suspension',
    rating: 5,
    quote:
      'They sent photos of the worn discs before replacing anything and explained why the cheaper pads would not last. Car stops dead straight now.',
    date: '2026-10-18',
    featured: true,
    published: true,
    order: 1,
  },
  {
    name: 'Daniel K.',
    vehicle: 'Honda CR-V',
    service: 'Diagnostics & Electrical',
    rating: 5,
    quote:
      'Two garages guessed at an intermittent warning light. Edge tested the loom, found a chafed wire and fixed it in an afternoon. No parts thrown at it.',
    date: '2026-09-29',
    featured: true,
    published: true,
    order: 2,
  },
  {
    name: 'Priya S.',
    vehicle: 'Tesla Model 3',
    service: 'Tyres & Wheel Services',
    rating: 5,
    quote:
      'Booked a tyre change online at 9pm, got a confirmation early next morning, and was in and out in forty minutes. No upselling on tyres I did not need.',
    date: '2026-09-12',
    featured: true,
    published: true,
    order: 3,
  },
  {
    name: 'Tom W.',
    vehicle: 'Ford Ranger',
    service: 'Transmission & Drivetrain',
    rating: 5,
    quote:
      'The gearbox quote was itemised and the price did not move. They also sent a video of the worn mount so I knew exactly what I was paying for.',
    date: '2026-08-21',
    featured: true,
    published: true,
    order: 4,
  },
  {
    name: 'Elena M.',
    vehicle: 'Volkswagen Golf',
    service: 'Inspection & Maintenance',
    rating: 5,
    quote:
      'Used a pre-purchase inspection here. The report flagged a prior repair the seller had not mentioned — saved me thousands. Honest, thorough and quick.',
    date: '2026-07-30',
    featured: true,
    published: true,
    order: 5,
  },
  {
    name: 'Samuel O.',
    vehicle: 'Mercedes-Benz Sprinter',
    service: 'Emergency & Recovery',
    rating: 5,
    quote:
      'Van died at 11pm on the interstate. Someone answered straight away, stayed on the phone while I moved to the shoulder, and the truck arrived in 35 minutes.',
    date: '2026-07-06',
    featured: true,
    published: true,
    order: 6,
  },
]

type SeedFaq = Omit<Faq, 'id' | 'createdAt' | 'updatedAt'>

export const DEFAULT_FAQS: SeedFaq[] = [
  {
    question: 'What types of vehicles do you repair?',
    answer:
      'We service cars, SUVs, pickups, vans and hybrids from all major makes. Our technicians are trained across petrol, diesel, hybrid and electric platforms, and we have high-voltage safety certification for EV work.',
    active: true,
    order: 1,
  },
  {
    question: 'How do I book an appointment?',
    answer:
      'Use the Book a service page: choose a service, pick an available date and time, add your vehicle and contact details, and you will get a reference code immediately. We confirm every booking the same working day.',
    active: true,
    order: 2,
  },
  {
    question: 'Do you offer emergency roadside assistance?',
    answer:
      'Yes — 24 hours a day, every day of the year. Call the roadside line or send an emergency request from the site with your location. We cover jump-starts, flat tyres, fuel delivery, lockouts, roadside repairs and towing.',
    active: true,
    order: 3,
  },
  {
    question: 'How much does a service cost?',
    answer:
      'A routine logbook service starts at $79 and depends on your vehicle, engine and the schedule interval. Every job is quoted in writing before work begins, and we call you if anything else needs attention.',
    active: true,
    order: 4,
  },
  {
    question: 'Can I request a quote online?',
    answer:
      'Of course. Send the vehicle details, a description of the problem and up to four photos on the Request a quote page. Most estimates are returned the same working day, and you can accept or decline online.',
    active: true,
    order: 5,
  },
  {
    question: 'Do you guarantee your repairs?',
    answer:
      'Yes. Every repair comes with a 12-month or 12,000-mile warranty on parts and labour, printed on your invoice. If something related fails, bring it back and we will put it right.',
    active: true,
    order: 6,
  },
]
