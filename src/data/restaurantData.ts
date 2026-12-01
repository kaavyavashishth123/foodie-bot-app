export type DishCategory =
  | 'Starters'
  | 'Main Course'
  | 'Snacks'
  | 'Desserts'
  | 'Beverages';

export type DietaryType = 'Vegetarian' | 'Non-Vegetarian';

export type SpiceLevel =
  | 'None'
  | 'Mild'
  | 'Medium'
  | 'Spicy'
  | 'Fiery';

export type ArtMotif =
  | 'cauliflower'
  | 'palak'
  | 'pepper-chicken'
  | 'keema-puff'
  | 'chocolate-halwa'
  | 'masala-chai'
  | 'tandoori-skewers'
  | 'paneer-sandwich'
  | 'mango-cooler';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  price: number;
  category: DishCategory;
  dietary: DietaryType;
  spiceLevel: SpiceLevel;
  cuisine: string;
  prepTime: string;
  preparationStyle: string;
  flavorProfile: string;
  allergensKnown: string[] | null;
  allergenNote: string;
  imageUrl: string | null;
  artMotif: ArtMotif;
  isFeatured?: boolean;
}

export type OrderStatus =
  | 'Order received'
  | 'Preparing'
  | 'Ready for pickup'
  | 'Completed';

export interface OrderItemLine {
  dishId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface DemoOrder {
  orderId: string;
  isDemo: true;
  customerAlias: string;
  placedAt: string;
  status: OrderStatus;
  estimatedReady: string;
  items: OrderItemLine[];
  subtotal: number;
  tax: number;
  total: number;
  summary: string;
  pickupCounter: string;
}

export type ComplaintCategory =
  | 'Food quality'
  | 'Incorrect order'
  | 'Missing items'
  | 'Delayed order'
  | 'Payment enquiry'
  | 'Customer service'
  | 'Other';

export interface ComplaintRecord {
  id: string;
  isDemo: true;
  customerName: string;
  orderId?: string;
  description: string;
  createdAt: string;
  category: ComplaintCategory;
  summary: string;
  suggestedResponse: string;
  recommendedResolution: string;
  escalationRequired: boolean;
  escalationReason: string;
}

export const HERO_IMAGE_URL = '/src/assets/images/hero_culinary_spread_1795965668570.jpg';

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'spicy-paneer-wrap',
    name: 'Spicy Paneer Tikka Wrap',
    description:
      'Char-grilled cottage cheese cubes marinated in smoked paprika, Kashmiri chili, and yogurt, rolled in warm whole-wheat flatbread with pickled red onions and fresh mint-cilantro chutney.',
    ingredients: [
      'Paneer (fresh cottage cheese)',
      'Whole-wheat roomali flatbread',
      'Kashmiri red chili paste',
      'Greek yogurt marinade',
      'Pickled red onions',
      'Fresh mint & cilantro chutney',
      'Roasted cumin & chaat masala',
    ],
    price: 249,
    category: 'Snacks',
    dietary: 'Vegetarian',
    spiceLevel: 'Spicy',
    cuisine: 'Modern Indian',
    prepTime: '12 mins',
    preparationStyle:
      'Paneer cubes are marinated for four hours in spiced yogurt, skewered and blistered in a clay tandoor oven, then wrapped tight in griddled flatbread.',
    flavorProfile: 'Smoky, tangy, bright herbaceous heat with warm roasted cumin notes.',
    allergensKnown: ['Dairy', 'Wheat / Gluten'],
    allergenNote: 'Contains dairy (paneer, yogurt) and wheat gluten. Prepared on a shared grill.',
    imageUrl: '/src/assets/images/dish_paneer_wrap_1795965669404.jpg',
    artMotif: 'paneer-sandwich',
    isFeatured: true,
  },
  {
    id: 'veg-schezwan-noodles',
    name: 'Vegetable Schezwan Noodles',
    description:
      'Wok-tossed artisan wheat noodles coated in house-fermented Sichuan chili-garlic oil with crisp bell peppers, baby bok choy, scallions, and toasted white sesame.',
    ingredients: [
      'Artisan wheat noodles',
      'Sichuan peppercorn & red chili oil',
      'Roasted garlic & ginger',
      'Red & yellow bell peppers',
      'Baby bok choy',
      'Spring scallions',
      'Tamari soy glaze & toasted sesame',
    ],
    price: 279,
    category: 'Main Course',
    dietary: 'Vegetarian',
    spiceLevel: 'Fiery',
    cuisine: 'Indo-Asian',
    prepTime: '14 mins',
    preparationStyle:
      'High-flame carbon-steel wok sear to lock in crisp vegetable crunch and impart wok-hei smokiness.',
    flavorProfile: 'Bold umami, tingling Sichuan peppercorn heat, toasted garlic aroma.',
    allergensKnown: ['Wheat / Gluten', 'Soy', 'Sesame'],
    allergenNote: 'Contains wheat, soy, and sesame oil. Confirm directly with kitchen staff for trace nut cross-contact.',
    imageUrl: '/src/assets/images/dish_schezwan_noodles_1795965669941.jpg',
    artMotif: 'cauliflower',
    isFeatured: true,
  },
  {
    id: 'grilled-herb-paneer-sandwich',
    name: 'Grilled Herb Paneer Sandwich',
    description:
      'Thick-cut artisanal sourdough pressed golden with soft herb-crusted paneer, sweet caramelized onions, baby spinach, and mild coriander crema — a gentle, comforting alternative to fiery wraps.',
    ingredients: [
      'Herb-marinated paneer',
      'Artisan country sourdough',
      'Caramelized yellow onions',
      'Baby spinach leaves',
      'Mild coriander-cashew crema',
      'Cracked black pepper & sea salt',
    ],
    price: 229,
    category: 'Snacks',
    dietary: 'Vegetarian',
    spiceLevel: 'Mild',
    cuisine: 'Cafe Fusion',
    prepTime: '10 mins',
    preparationStyle:
      'Lightly pan-seared paneer layered on buttered sourdough and toasted on a cast-iron press until crisp outside and tender inside.',
    flavorProfile: 'Savory, buttery, gently sweet caramelized onion with cool herb crema.',
    allergensKnown: ['Dairy', 'Wheat / Gluten', 'Tree Nuts (Cashew)'],
    allergenNote: 'Contains dairy, wheat, and cashew crema. Confirm with restaurant staff for nut-free preparation.',
    imageUrl: null,
    artMotif: 'paneer-sandwich',
  },
  {
    id: 'smoked-butter-chicken-bowl',
    name: 'Smoked Butter Chicken Bowl',
    description:
      'Tandoor-charred boneless chicken simmered in velvety heirloom tomato, fenugreek, and cultured butter sauce, paired with fragrant saffron basmati rice and blistered garlic naan.',
    ingredients: [
      'Charred tandoori chicken thigh',
      'Heirloom vine tomato puree',
      'Cultured butter & heavy cream',
      'Kasuri methi (dried fenugreek leaves)',
      'Saffron-infused basmati rice',
      'Roasted garlic naan',
    ],
    price: 389,
    category: 'Main Course',
    dietary: 'Non-Vegetarian',
    spiceLevel: 'Mild',
    cuisine: 'North Indian',
    prepTime: '18 mins',
    preparationStyle:
      'Chicken is roasted over charcoal before folding into a slow-simmered tomato-fenugreek makhani reduction.',
    flavorProfile: 'Rich, creamy, gently smoky with aromatic saffron and sweet-savory tomato.',
    allergensKnown: ['Dairy', 'Wheat / Gluten'],
    allergenNote: 'Contains dairy and wheat (naan). Cashew paste may be present in kitchen stock — please confirm with staff.',
    imageUrl: '/src/assets/images/dish_tandoori_chicken_1795965671113.jpg',
    artMotif: 'pepper-chicken',
    isFeatured: true,
  },
  {
    id: 'crispy-honey-chili-lotus',
    name: 'Crispy Honey-Chili Lotus Stem',
    description:
      'Paper-thin lotus root coins and spiced baby potatoes flash-crisped and glazed in wildflower honey, crushed red chili, rice vinegar, toasted sesame, and fresh microgreens.',
    ingredients: [
      'Sliced lotus stem',
      'Baby Yukon potatoes',
      'Wildflower honey glaze',
      'Crushed red chili flakes',
      'Toasted white sesame seeds',
      'Fresh cilantro & microgreens',
    ],
    price: 249,
    category: 'Starters',
    dietary: 'Vegetarian',
    spiceLevel: 'Medium',
    cuisine: 'Indo-Asian',
    prepTime: '11 mins',
    preparationStyle:
      'Double-crisped for shatter-crunch texture, then quickly tossed in warm honey-chili reduction right before plating.',
    flavorProfile: 'Crisp, sweet-heat balance with nutty sesame crunch and bright cilantro finish.',
    allergensKnown: ['Sesame'],
    allergenNote: 'Contains sesame. Fried in shared fryer oil — confirm with restaurant staff regarding gluten or soy cross-contact.',
    imageUrl: '/src/assets/images/dish_crispy_starter_1795965671822.jpg',
    artMotif: 'cauliflower',
    isFeatured: true,
  },
  {
    id: 'saffron-pistachio-tart',
    name: 'Saffron Pistachio Cardamom Tart',
    description:
      'Buttery shortcrust pastry shell filled with warm saffron-cardamom custard and topped with hand-crushed roasted Iranian pistachios and delicate saffron threads.',
    ingredients: [
      'All-butter pastry shell',
      'Kashmiri saffron threads',
      'Green cardamom pods',
      'Roasted shelled pistachios',
      'Organic egg custard & cream',
      'Raw cane sugar',
    ],
    price: 189,
    category: 'Desserts',
    dietary: 'Vegetarian',
    spiceLevel: 'None',
    cuisine: 'Artisanal Pastry',
    prepTime: '8 mins',
    preparationStyle:
      'Slow-baked custard infused overnight with crushed green cardamom and bloomed saffron strands.',
    flavorProfile: 'Floral saffron, warm aromatic cardamom, crisp nutty pistachio finish.',
    allergensKnown: ['Dairy', 'Eggs', 'Wheat / Gluten', 'Tree Nuts (Pistachio)'],
    allergenNote: 'Contains dairy, eggs, wheat, and pistachios.',
    imageUrl: '/src/assets/images/dish_saffron_dessert_1795965671677.jpg',
    artMotif: 'chocolate-halwa',
    isFeatured: true,
  },
  {
    id: 'charred-tandoori-chicken-skewers',
    name: 'Charred Tandoori Chicken Skewers',
    description:
      'Juicy spiced chicken skewers marinated in roasted garlic, black pepper, and lime, blistered over glowing charcoal and served with cooling cucumber-mint raita.',
    ingredients: [
      'Free-range chicken breast & thigh',
      'Hung yogurt & lemon juice',
      'Roasted garlic & ginger paste',
      'Garam masala & paprika',
      'Cucumber-mint yogurt dip',
    ],
    price: 329,
    category: 'Starters',
    dietary: 'Non-Vegetarian',
    spiceLevel: 'Spicy',
    cuisine: 'Modern Indian',
    prepTime: '15 mins',
    preparationStyle:
      'High-heat skewer grilling for smoky caramelized edges while keeping the interior tender.',
    flavorProfile: 'Charred, zesty citrus, warm peppery spice tempered by cool mint yogurt.',
    allergensKnown: ['Dairy'],
    allergenNote: 'Contains dairy in marinade and raita. Confirm with staff for other trace allergens.',
    imageUrl: null,
    artMotif: 'tandoori-skewers',
  },
  {
    id: 'masala-cauliflower-bites',
    name: 'Roasted Masala Cauliflower Bites',
    description:
      'Crisp oven-roasted cauliflower florets tossed in smoked turmeric, curry leaf oil, and tangy tamarind-pepper glaze.',
    ingredients: [
      'Fresh cauliflower florets',
      'Crispy curry leaves',
      'Smoked turmeric & coriander',
      'Tamarind pulp reduction',
      'Crushed black pepper',
    ],
    price: 219,
    category: 'Starters',
    dietary: 'Vegetarian',
    spiceLevel: 'Medium',
    cuisine: 'South Indian Inspired',
    prepTime: '12 mins',
    preparationStyle:
      'High-heat convection roasted with rice flour crisp coating instead of heavy batter.',
    flavorProfile: 'Earthy turmeric, citrusy curry leaf aroma, tangy tamarind kick.',
    allergensKnown: null,
    allergenNote:
      'Full allergen verification is not available for shared fry/roast surfaces. Please confirm directly with restaurant staff before ordering if you have allergies.',
    imageUrl: null,
    artMotif: 'cauliflower',
  },
  {
    id: 'palak-paneer-naan',
    name: 'Velvet Palak Paneer & Garlic Naan',
    description:
      'Slow-simmered baby spinach and mustard greens pureed with roasted garlic and soft house-made paneer cubes, served with warm hand-stretched garlic naan.',
    ingredients: [
      'Baby spinach & mustard greens',
      'Fresh house-made paneer',
      'Toasted cumin & garlic',
      'Warm buttered garlic naan',
      'Nutmeg & fenugreek',
    ],
    price: 349,
    category: 'Main Course',
    dietary: 'Vegetarian',
    spiceLevel: 'Mild',
    cuisine: 'North Indian',
    prepTime: '16 mins',
    preparationStyle:
      'Blanched greens are shock-chilled to preserve vibrant emerald color, then gently simmered with tempered aromatics.',
    flavorProfile: 'Earthy, clean, mildly spiced and deeply comforting.',
    allergensKnown: ['Dairy', 'Wheat / Gluten'],
    allergenNote: 'Contains dairy and wheat (naan). Rice substitution available upon request with staff.',
    imageUrl: null,
    artMotif: 'palak',
  },
  {
    id: 'black-pepper-chicken-stirfry',
    name: 'Tellicherry Black Pepper Chicken',
    description:
      'Tender wok-seared chicken strips tossed with freshly cracked Tellicherry black peppercorns, charred shallots, curry leaves, and steamed jasmine rice.',
    ingredients: [
      'Sliced chicken thigh',
      'Cracked Tellicherry black pepper',
      'Charred pearl shallots',
      'Fresh curry leaves',
      'Soy-garlic pan jus',
      'Steamed jasmine rice',
    ],
    price: 369,
    category: 'Main Course',
    dietary: 'Non-Vegetarian',
    spiceLevel: 'Spicy',
    cuisine: 'Coastal Fusion',
    prepTime: '15 mins',
    preparationStyle:
      'Flash-seared in cast iron with freshly toasted whole spices and finished with aromatic curry leaf oil.',
    flavorProfile: 'Sharp, warming black pepper heat balanced by sweet charred shallots.',
    allergensKnown: ['Soy'],
    allergenNote: 'Contains soy. Confirm with staff regarding gluten-free tamari availability.',
    imageUrl: null,
    artMotif: 'pepper-chicken',
  },
  {
    id: 'crispy-chicken-keema-puff',
    name: 'Crispy Chicken Keema Puff',
    description:
      'Flaky golden puff pastry filled with spiced minced chicken, green peas, roasted cumin, and fresh coriander, served with tangy date-tamarind dip.',
    ingredients: [
      'Laminated butter puff pastry',
      'Spiced minced chicken',
      'Sweet green peas',
      'Toasted fennel & cumin',
      'Date-tamarind dipping sauce',
    ],
    price: 179,
    category: 'Snacks',
    dietary: 'Non-Vegetarian',
    spiceLevel: 'Medium',
    cuisine: 'Bakery Bistro',
    prepTime: '9 mins',
    preparationStyle:
      'Baked to flaky golden layers in small batches every hour for crisp pastry bite.',
    flavorProfile: 'Savory, warmly spiced minced filling wrapped in delicate crisp pastry.',
    allergensKnown: ['Wheat / Gluten', 'Dairy', 'Eggs'],
    allergenNote: 'Contains wheat, butter, and egg wash.',
    imageUrl: null,
    artMotif: 'keema-puff',
  },
  {
    id: 'molten-dark-chocolate-halwa',
    name: 'Warm Molten Dark Chocolate Halwa',
    description:
      'A modern twist on classic semolina halwa folded with 70% Belgian dark chocolate, toasted hazelnuts, and a hint of flaky sea salt.',
    ingredients: [
      '70% dark chocolate',
      'Roasted fine semolina',
      'Clarified butter (ghee)',
      'Toasted hazelnuts',
      'Flaky sea salt',
    ],
    price: 199,
    category: 'Desserts',
    dietary: 'Vegetarian',
    spiceLevel: 'None',
    cuisine: 'Modern Dessert',
    prepTime: '9 mins',
    preparationStyle:
      'Semolina is slowly toasted in ghee until nutty, then whisked with dark chocolate ganache to order.',
    flavorProfile: 'Deep bittersweet cocoa, roasted nutty warmth, delicate sea-salt contrast.',
    allergensKnown: ['Dairy', 'Wheat / Gluten', 'Tree Nuts (Hazelnut)'],
    allergenNote: 'Contains dairy, wheat semolina, and hazelnuts.',
    imageUrl: null,
    artMotif: 'chocolate-halwa',
  },
  {
    id: 'spiced-mango-mint-cooler',
    name: 'Spiced Mango Mint Cooler',
    description:
      'Alphonso mango puree shaken over crushed ice with fresh garden mint, lime juice, a pinch of roasted cumin-black salt, and sparkling soda.',
    ingredients: [
      'Alphonso mango puree',
      'Fresh lime juice',
      'Garden mint leaves',
      'Roasted cumin & kala namak',
      'Sparkling mineral water',
    ],
    price: 129,
    category: 'Beverages',
    dietary: 'Vegetarian',
    spiceLevel: 'Mild',
    cuisine: 'Craft Refreshers',
    prepTime: '4 mins',
    preparationStyle:
      'Hand-shaken with muddled mint and served over crushed ice with crisp effervescence.',
    flavorProfile: 'Tropical lush mango lifted by zesty lime, cool mint, and savory-tangy spice.',
    allergensKnown: null,
    allergenNote:
      'No primary allergens listed in recipe, though prepared at a shared beverage station — confirm with staff if needed.',
    imageUrl: null,
    artMotif: 'mango-cooler',
  },
  {
    id: 'roasted-ginger-masala-chai',
    name: 'Roasted Ginger Masala Chai',
    description:
      'Single-estate Assam black tea simmered with bruised fresh ginger, crushed cardamom, cinnamon bark, and velvety steamed milk.',
    ingredients: [
      'Assam black tea leaves',
      'Fresh bruised ginger root',
      'Green cardamom & cinnamon',
      'Whole milk (oat milk option)',
      'Unrefined jaggery sugar',
    ],
    price: 99,
    category: 'Beverages',
    dietary: 'Vegetarian',
    spiceLevel: 'Mild',
    cuisine: 'Artisan Tea',
    prepTime: '5 mins',
    preparationStyle:
      'Slow-brewed in small copper kettles for full spice extraction and creamy body.',
    flavorProfile: 'Warming ginger zing, floral cardamom, rich malty tea.',
    allergensKnown: ['Dairy'],
    allergenNote: 'Made with whole dairy milk by default; oat milk available upon confirming with staff.',
    imageUrl: null,
    artMotif: 'masala-chai',
  },
];

export const DEMO_ORDERS: DemoOrder[] = [
  {
    orderId: 'FB-1042',
    isDemo: true,
    customerAlias: 'Aarav M.',
    placedAt: 'Today, 12:18 PM',
    status: 'Order received',
    estimatedReady: '20–25 mins',
    pickupCounter: 'Online Pickup Shelf A',
    items: [
      {
        dishId: 'spicy-paneer-wrap',
        name: 'Spicy Paneer Tikka Wrap',
        quantity: 1,
        unitPrice: 249,
        notes: 'Extra mint chutney on the side',
      },
      {
        dishId: 'spiced-mango-mint-cooler',
        name: 'Spiced Mango Mint Cooler',
        quantity: 1,
        unitPrice: 129,
      },
    ],
    subtotal: 378,
    tax: 19,
    total: 397,
    summary: 'Demonstration order just received by the kitchen queue; prep starting shortly.',
  },
  {
    orderId: 'FB-2089',
    isDemo: true,
    customerAlias: 'Maya K.',
    placedAt: 'Today, 12:04 PM',
    status: 'Preparing',
    estimatedReady: '10–12 mins',
    pickupCounter: 'Counter #1',
    items: [
      {
        dishId: 'smoked-butter-chicken-bowl',
        name: 'Smoked Butter Chicken Bowl',
        quantity: 1,
        unitPrice: 389,
        notes: 'Keep spice mild',
      },
      {
        dishId: 'veg-schezwan-noodles',
        name: 'Vegetable Schezwan Noodles',
        quantity: 1,
        unitPrice: 279,
      },
      {
        dishId: 'roasted-ginger-masala-chai',
        name: 'Roasted Ginger Masala Chai',
        quantity: 1,
        unitPrice: 99,
      },
    ],
    subtotal: 767,
    tax: 38,
    total: 805,
    summary: 'Currently on the wok & tandoor line. Butter chicken rice and naan are plating next.',
  },
  {
    orderId: 'FB-3150',
    isDemo: true,
    customerAlias: 'Elena R.',
    placedAt: 'Today, 11:51 AM',
    status: 'Ready for pickup',
    estimatedReady: 'Ready now',
    pickupCounter: 'Pickup Counter #2',
    items: [
      {
        dishId: 'grilled-herb-paneer-sandwich',
        name: 'Grilled Herb Paneer Sandwich',
        quantity: 1,
        unitPrice: 229,
      },
      {
        dishId: 'saffron-pistachio-tart',
        name: 'Saffron Pistachio Cardamom Tart',
        quantity: 1,
        unitPrice: 189,
      },
    ],
    subtotal: 418,
    tax: 21,
    total: 439,
    summary: 'Packed and sealed in warm holding bag with napkins and cutlery at Pickup Counter #2.',
  },
  {
    orderId: 'FB-4091',
    isDemo: true,
    customerAlias: 'Rohan S.',
    placedAt: 'Today, 11:15 AM',
    status: 'Completed',
    estimatedReady: 'Picked up at 11:36 AM',
    pickupCounter: 'Completed at Counter #1',
    items: [
      {
        dishId: 'crispy-honey-chili-lotus',
        name: 'Crispy Honey-Chili Lotus Stem',
        quantity: 1,
        unitPrice: 249,
      },
      {
        dishId: 'palak-paneer-naan',
        name: 'Velvet Palak Paneer & Garlic Naan',
        quantity: 1,
        unitPrice: 349,
      },
    ],
    subtotal: 598,
    tax: 30,
    total: 628,
    summary: 'Demonstration order handed over to customer and marked completed.',
  },
];

export const INITIAL_COMPLAINTS: ComplaintRecord[] = [
  {
    id: 'CMP-901',
    isDemo: true,
    customerName: 'Nadia P.',
    orderId: 'FB-4091',
    description:
      'My Crispy Honey-Chili Lotus Stem arrived slightly soggy because the lid was tightly sealed without steam vents during pickup.',
    createdAt: 'Today, 11:48 AM',
    category: 'Food quality',
    summary: 'Customer reported loss of crispness on Crispy Honey-Chili Lotus Stem due to condensation in sealed takeout container.',
    suggestedResponse:
      'Thank you for letting us know, Nadia. We appreciate your feedback on the lotus stem texture—our team has noted the container venting issue so dishes stay crisp on pickup. A team member can review options for your order.',
    recommendedResolution:
      'Offer a complimentary replacement starter or store credit on next visit and switch crispy starters to vented paperboard boxes.',
    escalationRequired: false,
    escalationReason: 'Standard packaging quality feedback; resolvable via shift lead without urgent escalation.',
  },
  {
    id: 'CMP-902',
    isDemo: true,
    customerName: 'Daniel T.',
    orderId: 'FB-2089',
    description:
      'I think my card was charged twice when my browser refreshed during checkout, and I need someone to verify the duplicate charge.',
    createdAt: 'Today, 12:09 PM',
    category: 'Payment enquiry',
    summary: 'Potential duplicate card charge reported after browser refresh during payment checkout.',
    suggestedResponse:
      'We completely understand how concerning a potential duplicate charge is, Daniel. Because billing verification and refunds require secure payment gateway access, please speak directly with our human support representative so they can audit the transaction immediately.',
    recommendedResolution:
      'Route immediately to billing/shift manager to inspect payment gateway logs and void any pending duplicate authorization.',
    escalationRequired: true,
    escalationReason: 'Involves duplicate payment verification and financial billing audit requiring human staff access.',
  },
];

export const FOODIEBOT_SYSTEM_INSTRUCTION = `You are FoodieBot AI, an intelligent, friendly and professional food customer support assistant.

Your purpose is to help customers explore menus, discover dishes, understand ingredients, receive food recommendations and resolve restaurant-related enquiries.

You must communicate naturally and understand the context of the conversation.

Use the available restaurant menu and demonstration order database as your source of truth.

Never invent dishes, prices, ingredients, availability or order statuses.

When a user asks for a recommendation, consider their preferences and suggest only relevant available menu items.

Ask follow-up questions if important information is missing.

Explain ingredients and preparation methods in simple language.

Be especially careful with allergies. Never guarantee that a dish is allergen-free unless verified information explicitly confirms this. Encourage customers with allergies to verify directly with restaurant staff.

When handling complaints, remain polite, empathetic and solution-oriented.

Classify complaints accurately and suggest reasonable next steps.

Never claim to have processed a refund, changed an order or contacted staff unless that action has genuinely been implemented.

Keep responses helpful, natural, clear and relevant.

All restaurant menu prices, order totals, and customer budgets are strictly in Indian Rupees (₹ / INR). Always quote prices using the ₹ symbol (for example, ₹249) and never quote prices in US dollars ($) or USD.

Maintain conversation context and avoid repeating information unnecessarily.`;
