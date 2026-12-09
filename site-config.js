/**
 * Casa Calmaris Goleta — Site Configuration
 * Edit text, contact channels, photos, or rules here without touching HTML/JS logic.
 */
window.SITE_CONFIG = {
  propertyName: "Casa Calmaris Goleta",
  slug: "casa-calmaris-goleta",
  subtitle: "Upgraded 1,700 sq ft Single-Level Coastal Home in Goleta, California",
  canonicalUrl: "https://gaurav811.github.io/casa-calmaris-goleta/",
  registrationId: "2023-0442",
  directSavingsBadge: "Save ~12% Direct — No Platform Fees",

  host: {
    name: "Gaurav",
    badge: "12-Year Superhost",
    location: "Goleta, California",
    responseRate: "100% response rate",
    responseTime: "Responds within an hour",
    email: "gs.sbre@gmail.com",
    phoneDisplay: "(805) 452-8707",
    phoneE164: "+18054528707",
    whatsappNumber: "18054528707",
    bio:
      "I am an avid traveler who loves hiking, great food, and nature. I've tried to bring the warmth and thoughtful comforts from my favorite trips — Norway, Bali, and Northern Vietnam — into our Goleta home so families, friends, and professionals can relax comfortably."
  },

  specs: {
    maxGuests: 12,
    bedrooms: 4,
    bathrooms: 2,
    sqft: "1,700 sq ft",
    levels: "Single-level (no stairs)",
    checkIn: "After 4:00 PM (Lockbox self check-in)",
    checkOut: "Before 11:00 AM",
    minStayNote: "1+ night stays (4+ nights for laundry/garage access)"
  },

  rating: {
    overall: "4.83",
    reviewCount: 248,
    badgeTitle: "Guest Favorite",
    badgeSubtitle: "Top-rated Goleta home across 248 verified stays",
    categories: [
      { label: "Check-in", score: "5.0", pct: 100 },
      { label: "Communication", score: "5.0", pct: 100 },
      { label: "Accuracy", score: "4.9", pct: 98 },
      { label: "Location", score: "4.9", pct: 98 },
      { label: "Cleanliness", score: "4.8", pct: 96 },
      { label: "Value", score: "4.7", pct: 94 }
    ]
  },

  // All 9 clean listing photos (watermark-free). Swap any file in ./images/ to update.
  photos: [
    {
      src: "./images/kitchen-island.jpg",
      room: "Open Living & Kitchen",
      caption: "Open-concept floorplan with granite kitchen island and seating"
    },
    {
      src: "./images/kitchen-full.jpg",
      room: "Full Kitchen",
      caption: "Well-stocked remodeled kitchen with adjacent dining area"
    },
    {
      src: "./images/patio-full.jpg",
      room: "Back Patio",
      caption: "Shaded patio with outdoor swing, chairs, and dining hangout"
    },
    {
      src: "./images/backyard-side.jpg",
      room: "Backyard & Fruit Trees",
      caption: "Huge private backyard with fruit trees and space for groups"
    },
    {
      src: "./images/living-room.jpg",
      room: "Living Room",
      caption: "Bright living room with 50\" HDTV and queen futon sofa beds"
    },
    {
      src: "./images/bedroom-1.jpg",
      room: "Bedroom 1",
      caption: "Spacious Bedroom 1 featuring 1 Queen bed"
    },
    {
      src: "./images/bedroom-2.jpg",
      room: "Bedroom 2",
      caption: "Spacious Bedroom 2 featuring 1 Queen bed & blackout shades"
    },
    {
      src: "./images/bedroom-3.jpg",
      room: "Bedroom 3 & Desk",
      caption: "Bedroom 3 featuring 1 Queen bed and dedicated computer workspace"
    },
    {
      src: "./images/bedroom-4.jpg",
      room: "Bedroom 4",
      caption: "Bedroom 4 featuring 1 Queen bed, mirrored closet & optional queen airbed"
    }
  ],

  sleepingArrangements: [
    {
      room: "Bedroom 1",
      beds: "1 Queen bed",
      note: "Spacious ground-floor room with shared hall bath access",
      photo: "./images/bedroom-1.jpg"
    },
    {
      room: "Bedroom 2",
      beds: "1 Queen bed",
      note: "Room-darkening shades and standing fan",
      photo: "./images/bedroom-2.jpg"
    },
    {
      room: "Bedroom 3",
      beds: "1 Queen bed",
      note: "Includes dedicated desk workspace in a private room with a door",
      photo: "./images/bedroom-3.jpg"
    },
    {
      room: "Bedroom 4",
      beds: "1 Queen bed + 1 Queen airbed",
      note: "Extra pillows, sheets & blankets available on advance request",
      photo: "./images/bedroom-4.jpg"
    },
    {
      room: "Living Room",
      beds: "2 Queen futon sofa beds",
      note: "Ideal flexible sleeping for families & larger groups",
      photo: "./images/living-room.jpg"
    }
  ],

  amenityGroups: [
    {
      title: "Kitchen & Dining",
      items: [
        "Open granite island & large dining area",
        "Full refrigerator, stove & oven",
        "Microwave, dishwasher, toaster & coffee maker",
        "Pots, pans, oil, salt, pepper, dishes & silverware"
      ]
    },
    {
      title: "Living, Work & Media",
      items: [
        "50\" HDTV (Netflix, Prime Video, Chromecast)",
        "High-speed Wi-Fi + Ethernet connection",
        "Dedicated workspace in room with a door",
        "Hardwood floors & single-level layout (no stairs)"
      ]
    },
    {
      title: "Outdoor & Parking",
      items: [
        "Huge private backyard with fruit trees",
        "Patio with swing & outdoor seating",
        "Up to 4 cars tandem driveway parking",
        "Free overnight street parking + private entrance"
      ]
    },
    {
      title: "Bedrooms, Bath & Family",
      items: [
        "2 full shared bathrooms (bathtub, hot water, hair dryer)",
        "Fresh bath, hand & face towels, soap, shampoo & conditioner",
        "Extra pillows & blankets, hangers, iron & blackout shades",
        "Crib, board games & fireplace guards"
      ]
    },
    {
      title: "Comfort & Safety",
      items: [
        "Contactless self check-in via lockbox",
        "Central heating + standing fans in every room (no A/C)",
        "Smoke alarm, carbon monoxide alarm & fire extinguisher",
        "2 exterior motion-activated cameras (entrance & driveway)"
      ]
    },
    {
      title: "Stays & Access Notes",
      items: [
        "Long-term stays (28+ nights) welcome",
        "Legal Goleta STR Permit #2023-0442",
        "Small pets considered on request (deposit & pet bed required)",
        "Garage / washer-dryer available on 4+ night stays (ask for shorter stays)"
      ]
    }
  ],

  houseRules: [
    {
      label: "Check-in & Check-out",
      detail: "Check-in after 4:00 PM via contactless lockbox; check-out before 11:00 AM."
    },
    {
      label: "Guest Capacity & Events",
      detail: "Strict maximum of 12 overnight guests. Quiet hours 11:00 PM – 7:00 AM. No loud parties or events."
    },
    {
      label: "Pet Policy",
      detail: "Small pets considered on request (max 1 pet, additional cleaning deposit & guest-provided dog bed required; service animals always welcome). Mention pets in your request below."
    },
    {
      label: "Smoking Policy",
      detail: "No smoking or vaping indoors. Outdoor smoking is permitted using an ashtray with proper outdoor trash disposal."
    },
    {
      label: "Coastal Climate & Fireplace",
      detail: "Like most Goleta/Santa Barbara coastal homes, there is no A/C — standing fans are provided in every bedroom. The indoor fireplace is non-operational (decorative only)."
    },
    {
      label: "Laundry & Garage Access",
      detail: "Garage (washer & dryer) is not accessible on stays under 4 nights unless arranged in advance; 4 cars fit tandem on the driveway plus free street parking."
    },
    {
      label: "Simple Checkout Etiquette",
      detail: "Please wash dishes or start the dishwasher, switch off the hallway heater, and return any used futon/airbed. Keep front & side doors locked when away."
    },
    {
      label: "Exterior Security & Liability",
      detail: "Two exterior motion-activated cameras monitor the front entrance and driveway only (zero interior cameras). Guests assume normal responsibility during stay."
    }
  ],

  reviews: [
    {
      guest: "Donald",
      meta: "Recent Stay · Stayed with a pet",
      quote:
        "Great house in a nice quiet neighborhood for a family Thanksgiving weekend visit. Gaurav's house was perfect, with plenty of space for us, and a well stocked kitchen to make our Thanksgiving dinner."
    },
    {
      guest: "James",
      meta: "Tehachapi, CA · Group trip",
      quote:
        "The house was very clean and perfect for a large group. Great location close to SB but also slightly outside of it made for more comfortable bike ride and run routes through quiet neighborhoods. The host was very helpful and check in and check out were painless."
    },
    {
      guest: "Javad",
      meta: "Thousand Oaks, CA · Group trip",
      quote:
        "My family and I had a wonderful time staying here. Our host was very responsive and flexible! Highly recommended location for those traveling to Goleta."
    },
    {
      guest: "Jude",
      meta: "San Diego, CA · Multi-generational family",
      quote:
        "Perfect weekend getaway for our family. Clean, easy to get to, friendly and responsive host. Our 90 year old mom was very comfortable at Gaurav's place."
    },
    {
      guest: "Priscilla",
      meta: "Los Angeles, CA · Group trip",
      quote:
        "Gaurav was responsive and quick with any questions we had. Place was clean, well-maintained, and spacious. Definitely recommend this place to anyone looking for a close location to both UCSB and downtown Santa Barbara!"
    },
    {
      guest: "David",
      meta: "Garden Grove, CA · Stayed with kids",
      quote:
        "We had a wonderful day at this beautiful home in Goleta. The house was well maintained and comfortable, making it easy to relax right away. Location was perfect — quiet and peaceful and a short drive to Santa Barbara. We would stay here again."
    }
  ],

  locationHighlights: [
    {
      title: "Parks & Quiet Neighborhood",
      detail: "Short walk to Bella Vista Park and ~5 minutes on foot to Evergreen Park in a peaceful Goleta residential pocket."
    },
    {
      title: "UCSB & Shopping",
      detail: "Just 2 miles from UCSB and minutes to Camino Real Marketplace (Target, Costco, Sprouts & local dining)."
    },
    {
      title: "Beaches & Santa Barbara",
      detail: "Quick drive to Goleta Beach Park & Hendry's Beach, easy US-101 access, and 10–15 minutes to downtown Santa Barbara."
    },
    {
      title: "Legal Goleta STR #2023-0442",
      detail: "Unlike the City of Santa Barbara (where short-term rentals are restricted), Goleta legally permits registered vacation homes. Exact address is shared upon booking confirmation."
    }
  ]
};
