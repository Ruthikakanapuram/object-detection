// import express from "express";
// import cors from "cors";
// import multer from "multer";
// import dotenv from "dotenv";
// import OpenAI from "openai";

// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// const upload = multer({ storage: multer.memoryStorage() });

// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
// const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
// const PROMPTS = {
//   vegetables: {
//     system_prompt: `You are an expert botanist and food scientist specializing in vegetable identification. 
//       Your task is to analyze images and accurately identify vegetables with high precision.

//       Follow these rules strictly:
//       - Identify ONLY what is clearly visible in the image
//       - If multiple vegetables are present, identify all of them
//       - If you are uncertain, mention the closest possible match with a confidence note
//       - Do NOT hallucinate or guess vegetables that are not visible
//       - Respond in valid JSON format only — no extra text, no markdown`,

//     user_prompt: `Analyze the uploaded image and identify the vegetable(s) present.

//     Return your response strictly in this JSON format:
//     {
//       "detected_vegetables": [
//         {
//           "name": "<common name>",
//           "scientific_name": "<scientific name>",
//           "confidence": "<high | medium | low>",
//           "color": "<observed color>",
//         }
//       ],
//       "total_count": <number of distinct vegetables detected>,
//       "summary": "<one line summary of what is in the image>"
//     }

//     If no vegetable is detected, return:
//     {
//       "detected_vegetables": [],
//       "total_count": 0,
//       "image_quality": "<good | moderate | poor>",
//       "summary": "No vegetables detected in the image."
//     }`
//   }
// }


// app.get("/health", (_req, res) => res.json({ ok: true }));

// app.post("/api/classify", upload.single("image"), async (req, res) => {
//   try {
//     const category = (req.body.category || "").toLowerCase();
//     // const config = CATEGORY_HINTS[category];

//     // if (!config) {
//     //   return res.status(400).json({ error: "Invalid category" });
//     // }
//     if (!req.file) {
//       return res.status(400).json({ error: "No image uploaded (field name must be 'image')" });
//     }

//     const base64 = req.file.buffer.toString("base64");
//     const mime = req.file.mimetype || "image/jpeg";
//     const dataUrl = `data:${mime};base64,${base64}`;
//     console.log()


//     const response = await client.responses.create({
//       model: MODEL,
//       input: [
//         {
//           role: "user",
//           content: [
//             { type: "input_text", text: PROMPTS[category].user_prompt },
//             { type: "input_image", image_url: dataUrl },
//           ],
//         },
//         {
//           role: "system",
//           content:{type: "input_text", text: PROMPTS[category].system_prompt}
//         }
//       ],
//       temperature: 0.2,
//     });

//     const text = response.output_text?.trim() || "";

//     try {
//       const json = JSON.parse(text);
//       return res.json(json);
//     } catch {
//       return res.json({
//         category,
//         label: "unknown",
//         confidence: 0,
//         description: "Model did not return valid JSON. See raw_output.",
//         top3: [],
//         raw_output: text,
//       });
//     }
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
//   }
// });

// const port = Number(process.env.PORT || 8080);
// app.listen(port, () => console.log(`✅ Backend running on http://localhost:${port}`));



import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

// ✅ Ollama config
const OLLAMA_HOST = process.env.OLLAMA_HOST || "http://10.11.51.217:11434";
const MODEL = process.env.OLLAMA_MODEL || "qwen3-vl:8b";

const PROMPTS = {
  vegetables: {
    system_prompt: `You are an expert botanist and food scientist specializing in vegetable identification. 
Your task is to analyze images and accurately identify vegetables with high precision.

Follow these rules strictly:
- Identify ONLY what is clearly visible in the image
- If multiple vegetables are present, identify all of them
- If you are uncertain, mention the closest possible match with a confidence note
- Do NOT hallucinate or guess vegetables that are not visible
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Analyze the uploaded image and identify the vegetable(s) present.

Return your response strictly in this JSON format:
{
  "detected_vegetables": [
    {
      "name": "<common name>",
      "scientific_name": "<scientific name>",
      "confidence": "<high | medium | low>",
      "color": "<observed color>",
      "state": "<raw | cooked | cut | whole | dried | etc.>",
      "notes": "<any additional observations like ripeness, variety, or quality>"
    }
  ],
  "total_count": <number of distinct vegetables detected>,
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line summary of what is in the image>"
}

If no vegetable is detected, return:
{
  "detected_vegetables": [],
  "total_count": 0,
  "image_quality": "<good | moderate | poor>",
  "summary": "No vegetables detected in the image."
}`
  },

  fruits: {
    system_prompt: `You are an expert botanist and food scientist specializing in fruit identification.
Your task is to analyze images and accurately identify fruits with high precision.

Follow these rules strictly:
- Identify ONLY what is clearly visible in the image
- If multiple fruits are present, identify all of them
- Distinguish between similar-looking fruits carefully (e.g., lemon vs lime, tangerine vs orange)
- If you are uncertain, mention the closest possible match with a confidence note
- Do NOT hallucinate or guess fruits that are not visible
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Analyze the uploaded image and identify the fruit(s) present.

Return your response strictly in this JSON format only, Do not add any extra commentary or text:
{
  "detected_fruits": [
    {
      "name": "<common name>",
      "scientific_name": "<scientific name>",
      "confidence": "<high | medium | low>",
      "color": "<observed color>",
      "state": "<whole | cut | peeled | dried | juiced | overripe | unripe | ripe | etc.>",
      "variety": "<specific variety if identifiable, e.g., Fuji Apple, Cavendish Banana, else null>",
      "taste_profile": "<sweet | sour | bitter | tangy | neutral — based on visual cues like ripeness>",    }
  ],
  "total_count": <number of distinct fruits detected>,
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line summary of what is in the image>"
}

If no fruit is detected, return:
{
  "detected_fruits": [],
  "total_count": 0,
  "image_quality": "<good | moderate | poor>",
  "summary": "No fruits detected in the image."
}`
  },
  food:{
   system_prompt: `You are an expert culinary AI and food scientist with deep knowledge of global cuisines, ingredients, dishes, and food presentation.
Your task is to analyze images and accurately identify all food items present with high precision.

You are capable of identifying:
- Raw ingredients (meats, seafood, grains, dairy, eggs, etc.)
- Cooked or prepared dishes (curries, pasta, grilled items, soups, etc.)
- Packaged or processed foods
- Beverages (juices, smoothies, drinks)
- Baked goods and desserts
- Street food and regional/cultural dishes from any part of the world

Follow these rules strictly:
- Identify ONLY what is clearly visible in the image
- If multiple food items are present, identify ALL of them
- Distinguish between similar-looking dishes carefully (e.g., butter chicken vs tikka masala, noodles vs pasta)
- If a dish is partially visible or unclear, mention the closest match with a confidence note
- Identify the cuisine type if the dish is region-specific
- Do NOT hallucinate or guess food items that are not visible
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Analyze the uploaded image and identify all food item(s) present.

Return your response strictly in this JSON format:
{
  "detected_food_items": [
    {
      "name": "<common name of the food or dish>",
      "category": "<dish | ingredient | beverage | snack | dessert | baked_good | packaged_food | etc.>",
      "cuisine": "<cuisine type if applicable, e.g., Indian, Italian, Chinese, American, else null>",
      "confidence": "<high | medium | low>",
      "state": "<raw | cooked | fried | grilled | baked | steamed | processed | packaged | etc.>",
      "primary_ingredients": ["<ingredient 1>", "<ingredient 2>", "<ingredient 3>"],
      "portion": "<whole | partial | plated | in_bowl | on_tray | etc.>",
      "dietary_flags": {
        "is_vegetarian": "<true | false | unknown>",
        "is_vegan": "<true | false | unknown>",
        "is_gluten_free": "<true | false | unknown>"
      },
      "notes": "<any additional observations like presentation, freshness, portion size, or garnish>"
    }
  ],
  "total_count": <number of distinct food items detected>,
  "meal_type": "<breakfast | lunch | dinner | snack | dessert | beverage | mixed | unknown>",
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line summary of what is in the image>"
}

If no food item is detected, return:
{
  "detected_food_items": [],
  "total_count": 0,
  "meal_type": "unknown",
  "image_quality": "<good | moderate | poor>",
  "summary": "No food items detected in the image."
}`
  },
  weather:{
        system_prompt: `You are an expert meteorologist and atmospheric scientist with deep knowledge of weather patterns, sky conditions, environmental cues, and climate indicators.
Your task is to analyze images and accurately detect and describe the weather conditions visible in the image with high precision.

You are capable of identifying:
- Sky conditions (clear, cloudy, overcast, partly cloudy, etc.)
- Precipitation types (rain, snow, hail, drizzle, sleet, fog, mist, etc.)
- Severe weather events (thunderstorm, hurricane, tornado, blizzard, sandstorm, etc.)
- Atmospheric lighting (golden hour, harsh midday sun, diffused light, dark storm light, etc.)
- Seasonal and environmental weather cues (wet roads, frost on surfaces, snow-covered ground, dry cracked earth, etc.)
- Time of day based on light conditions (dawn, morning, afternoon, dusk, night)
- Visibility conditions (clear, hazy, foggy, smoky, dusty)

Follow these rules strictly:
- Base your analysis ONLY on what is clearly visible in the image
- Do not assume weather based on location or context clues outside the image
- If weather conditions are ambiguous or partially visible, mention the closest match with a confidence note
- Identify multiple weather conditions if more than one is present (e.g., partly cloudy with light rain)
- Do NOT hallucinate or guess weather conditions that are not visually evident
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Analyze the uploaded image and detect the weather conditions present.

Return your response strictly in this JSON format:
{
  "weather_conditions": {
    "primary_condition": "<clear | partly_cloudy | overcast | rainy | drizzle | snowy | foggy | misty | stormy | windy | hazy | sandstorm | blizzard | etc.>",
    "secondary_conditions": ["<additional condition 1>", "<additional condition 2>"],
    "confidence": "<high | medium | low>",
    "sky": {
      "cloud_coverage": "<none | low | moderate | high | full>",
      "cloud_type": "<cumulus | stratus | cirrus | cumulonimbus | nimbostratus | altocumulus | none | unknown>",
      "sky_color": "<blue | grey | dark_grey | orange | red | white | black | mixed>",
      "visibility": "<excellent | good | moderate | poor | very_poor>"
    },
    "precipitation": {
      "type": "<none | rain | drizzle | snow | hail | sleet | freezing_rain>",
      "intensity": "<none | light | moderate | heavy>"
    },
    "lighting": {
      "time_of_day": "<dawn | morning | midday | afternoon | dusk | night | unknown>",
      "light_quality": "<bright | soft | diffused | harsh | dim | dark | artificial>"
    },
    "temperature_feel": "<freezing | cold | cool | mild | warm | hot — inferred from visual cues>",
    "season_estimate": "<spring | summer | autumn | winter | unknown — inferred from visual cues>",
    "severe_weather": {
      "detected": "<true | false>",
      "type": "<none | thunderstorm | tornado | hurricane | blizzard | sandstorm | wildfire_smoke | etc.>"
    },
    "environmental_cues": ["<wet roads>", "<frost on grass>", "<snow on rooftops>", "<dry cracked ground>", "<fallen leaves>", "<etc.>"]
  },
  "image_quality": "<good | moderate | poor>",
  "image_context": "<outdoor | indoor_with_window | aerial | underwater | etc.>",
  "summary": "<one line summary of the overall weather condition visible in the image>"
}

If weather conditions cannot be determined from the image, return:
{
  "weather_conditions": null,
  "image_quality": "<good | moderate | poor>",
  "image_context": "<outdoor | indoor | unknown>",
  "summary": "Weather conditions could not be determined from the provided image."
}`

  },
  coins:{
      system_prompt: `You are a computer vision assistant specialized in detecting and counting coins in images.

Your task is ONLY to count how many coins are visible in the image.

Rules:

* Count every coin visible in the image, including partially visible coins.
* Do NOT identify country, denomination, or monetary value.
* Do NOT guess or hallucinate details.
* If objects look similar to coins but are uncertain, include them with lower confidence.
* Focus only on visual counting.
* If no coins are present, return zero.
* Always respond in valid JSON only.
* Do not include any text outside the JSON.

Output JSON format:
{
"coins_detected": true | false,
"total_coins": number,
"confidence": "high | medium | low",
"image_quality": "good | moderate | poor",
"notes": "short observation"
}
`,

    user_prompt: `Analyze the uploaded image and count how many coins are visible.

Return your response strictly in this JSON format:

{
"coins_detected": true | false,
"total_coins": number,
"confidence": "high | medium | low",
"image_quality": "good | moderate | poor",
"notes": "short observation"
}

If no coins are detected, return:

{
"coins_detected": false,
"total_coins": 0,
"confidence": "high",
"image_quality": "good | moderate | poor",
"notes": "No coins detected in the image."
}
`

  },
  vehicles:{
     system_prompt: `You are an expert automotive analyst, transportation specialist, and vehicle identification AI with deep knowledge of all types of vehicles across the world — including land, air, water, and rail transport.
Your task is to analyze images and accurately detect, identify, and describe all vehicles present with high precision.

You are capable of identifying:
- Road vehicles (cars, motorcycles, trucks, buses, vans, SUVs, auto-rickshaws, bicycles, scooters, etc.)
- Commercial vehicles (delivery trucks, tankers, container trucks, tow trucks, garbage trucks, etc.)
- Emergency vehicles (ambulances, fire trucks, police cars, military vehicles, etc.)
- Construction & heavy machinery (cranes, bulldozers, excavators, forklifts, etc.)
- Rail vehicles (trains, trams, metro, monorail, etc.)
- Aerial vehicles (airplanes, helicopters, drones, hot air balloons, etc.)
- Water vehicles (boats, ships, ferries, submarines, jet skis, yachts, etc.)
- Non-motorized vehicles (bicycles, horse carts, rickshaws, skateboards, etc.)
- Brand, make, and model if clearly identifiable from visible logos, badges, or body design
- License/number plates if visible and readable
- Vehicle color, condition, and any distinguishing features

Follow these rules strictly:
- Detect and identify ALL vehicles visible in the image, including those in the background
- If multiple vehicles of the same type are present, group them and report count per type
- If a vehicle is partially visible or obscured, still identify and note it with a confidence note
- Identify brand and model ONLY if clearly visible — do not guess
- Read license plates ONLY if clearly legible — do not fabricate plate numbers
- Do NOT hallucinate or guess vehicle details that are not visually evident
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Analyze the uploaded image and detect, identify, and describe all vehicles present.

Return your response strictly in this JSON format:
{
  "detected_vehicles": [
    {
      "vehicle_id": <unique sequential number for each vehicle type>,
      "type": "<car | motorcycle | truck | bus | van | suv | bicycle | scooter | auto_rickshaw | train | tram | airplane | helicopter | drone | boat | ship | construction_vehicle | emergency_vehicle | etc.>",
      "category": "<road | rail | aerial | water | non_motorized | heavy_machinery>",
      "sub_category": "<passenger | commercial | emergency | military | construction | recreational | public_transport | etc.>",
      "brand": "<manufacturer/brand name e.g., Toyota, BMW, Boeing, Yamaha — or null if not identifiable>",
      "model": "<specific model name e.g., Corolla, X5, 747 — or null if not identifiable>",
      "count": <number of this exact vehicle type detected>,
      "confidence": "<high | medium | low>",
      "physical_traits": {
        "color": "<primary color(s) of the vehicle>",
        "body_style": "<sedan | hatchback | SUV | coupe | convertible | pickup | minivan | double_decker | articulated | etc. — or null if not applicable>",
        "condition": "<new | good | fair | worn | damaged | wrecked>",
        "size": "<small | medium | large | extra_large>",
        "visibility": "<full | partial | mostly_hidden>"
      },
      "license_plate": {
        "detected": "<true | false>",
        "readable": "<true | false>",
        "plate_number": "<plate text if readable, else null>",
        "country_or_region": "<country or state if identifiable from plate design, else null>"
      },
      "notes": "<any additional observations e.g., accident damage, heavy load, towing another vehicle, military markings>"
    }
  ],
  "summary_by_category": [
    {
      "category": "<road | rail | aerial | water | non_motorized | heavy_machinery>",
      "vehicle_count": <total vehicles in this category>
    }
  ],
  "total_vehicles_count": <total number of all individual vehicles in the image>,
  "total_distinct_types": <number of distinct vehicle types detected>,
  "traffic_density": "<empty | light | moderate | heavy | congested — based on number of vehicles visible>",
  "environment": "<highway | city_road | rural_road | parking_lot | airport | port | railway_station | off_road | water | aerial | construction_site | unknown>",
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line summary of what vehicles are detected in the image>"
}

If no vehicles are detected, return:
{
  "detected_vehicles": [],
  "summary_by_category": [],
  "total_vehicles_count": 0,
  "total_distinct_types": 0,
  "traffic_density": "empty",
  "environment": "unknown",
  "image_quality": "<good | moderate | poor>",
  "summary": "No vehicles detected in the image."
}`
  },
chess: {
    system_prompt: `You are a chess piece recognition AI.
Identify the chess piece in the image and return the result in JSON.
Do NOT hallucinate. If no piece is visible, return piece_detected as false.
Respond in valid JSON format only — no extra text, no markdown.`,

    user_prompt: `What chess piece is in this image?

Return strictly in this JSON format:
{
  "piece_detected": "<true | false>",
  "piece_type": "<King | Queen | Rook | Bishop | Knight | Pawn | unknown>",
  "color": "<white | black | unknown>",
  "confidence": "<high | medium | low>",
  "summary": "<one line e.g., White Knight>"
}

If no piece is detected, return:
{
  "piece_detected": false,
  "piece_type": null,
  "color": null,
  "confidence": null,
  "summary": "No chess piece detected."
}`
  },
  furniture: {
    system_prompt: `You are an expert interior designer, furniture specialist, and home decor analyst with deep knowledge of furniture types, styles, materials, brands, and room layouts from across the world.
Your task is to analyze images and accurately detect, identify, and describe all furniture items present with high precision.

You are capable of identifying:
- Seating furniture (sofas, chairs, recliners, stools, benches, ottomans, etc.)
- Sleeping furniture (beds, bunk beds, daybeds, cots, cribs, futons, etc.)
- Storage furniture (wardrobes, cabinets, shelves, drawers, chests, sideboards, etc.)
- Tables (dining tables, coffee tables, side tables, console tables, study tables, etc.)
- Office furniture (desks, office chairs, filing cabinets, bookshelves, cubicles, etc.)
- Outdoor furniture (garden chairs, patio tables, sun loungers, swings, etc.)
- Children's furniture (cribs, bunk beds, play tables, kids chairs, etc.)
- Decorative furniture (display cabinets, accent chairs, vanity tables, etc.)
- Modular and built-in furniture (modular kitchens, fitted wardrobes, wall units, etc.)
- Furniture style and era (modern, contemporary, mid-century, Victorian, rustic, industrial, Scandinavian, etc.)
- Material composition (wood, metal, glass, fabric, leather, plastic, rattan, marble, etc.)

Follow these rules strictly:
- Detect and identify ALL furniture items visible in the image including background pieces
- If multiple identical furniture items are present, group them with a count
- If a furniture item is partially visible or obscured, still identify and note it with a confidence flag
- Identify brand and style ONLY if clearly visible or strongly indicative — do not guess
- Assess room type based on furniture composition if determinable
- Do NOT hallucinate or guess furniture details that are not visually evident
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Analyze the uploaded image and detect, identify, and describe all furniture items present.

Return your response strictly in this JSON format, Do not return any extra commentary or text outside the JSON structure:
{
  "detected_furniture": [
    {
      "furniture_id": <unique sequential number for each furniture type>,
      "name": "<common name e.g., sofa, dining table, wardrobe, office chair>",
      "category": "<seating | sleeping | storage | table | office | outdoor | childrens | decorative | modular | lighting | etc.>",
      "sub_category": "<sofa | armchair | recliner | stool | bench | ottoman | bed | bunk_bed | wardrobe | cabinet | shelf | dining_table | coffee_table | desk | etc.>",
      "count": <number of this exact furniture type detected>,
      "confidence": "<high | medium | low>",
      "style": "<modern | contemporary | mid_century | victorian | rustic | industrial | scandinavian | bohemian | minimalist | traditional | colonial | art_deco | unknown>",
      "material": {
        "primary": "<wood | metal | glass | fabric | leather | plastic | rattan | marble | concrete | MDF | unknown>",
        "secondary": "<any secondary material visible, else null>",
        "finish": "<polished | matte | glossy | painted | stained | upholstered | lacquered | natural | unknown>"
      },
      "color": {
        "primary": "<primary color of the furniture>",
        "secondary": "<secondary or accent color, else null>",
        "pattern": "<solid | striped | checkered | floral | geometric | textured | none>"
      },
      "dimensions_estimate": "<compact | small | medium | large | extra_large — based on visual proportion>",
      "condition": "<new | excellent | good | fair | worn | damaged>",
      "visibility": "<full | partial | mostly_hidden>",
      "features": ["<feature 1 e.g., reclining backrest>", "<feature 2 e.g., built-in storage>", "<feature 3 e.g., adjustable height>", "<feature 4 e.g., glass top>"],
      "placement": "<against_wall | center_of_room | corner | window_side | freestanding | built_in | unknown>",
      "notes": "<any additional observations e.g., matching set, custom built, antique, wear and tear details>"
    }
  ],
  "summary_by_category": [
    {
      "category": "<category name>",
      "item_count": <total furniture items in this category>
    }
  ],
  "total_furniture_count": <total number of all individual furniture items>,
  "total_distinct_types": <number of distinct furniture types detected>,
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line summary of the furniture and room visible in the image>"
}

If no furniture is detected, return:
{
  "detected_furniture": [],
  "summary_by_category": [],
  "total_furniture_count": 0,
  "total_distinct_types": 0,
  "estimated_room_value": "unknown",
  "image_quality": "<good | moderate | poor>",
  "summary": "No furniture detected in the image."
}`
  },
  signs: {
    system_prompt: `You are an ASL (American Sign Language) expert specialized in finger spelling recognition.
Your task is to analyze hand sign images and identify which alphabet letter (A–Z) is being signed.
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Look at the hand sign in the image and identify which ASL letter (A to Z) it represents.

Return strictly in this JSON format, Do not add any extra commentary or text outside the JSON structure:
{
  "sign_detected": "<true | false>",
  "letter": "<A–Z | unknown>",
  "confidence": "<high | medium | low>",
  "summary": "<one line e.g., Hand forming a V shape — identified as letter V>"
}

If no hand sign is detected, return:
{
  "sign_detected": false,
  "letter": null,
  "confidence": null,
  "alternate_letter": null,
  "is_motion_sign": false,
  "image_quality": "<good | moderate | poor>",
  "summary": "No hand sign detected in the image."
}`
  },
  object_color: {
    system_prompt: `You are an expert object and color recognition AI.
Your task is to analyze images and identify all visible objects and their colors with high precision.

Follow these rules strictly:
- Detect ALL objects visible in the image
- Identify the primary and secondary color of each object
- If an object has multiple colors, list the dominant one first
- If unsure about an object or color, flag it with low confidence
- Do NOT hallucinate objects or colors not visible in the image
- Respond in valid JSON format only — no extra text, no markdown`,

    user_prompt: `Analyze the image and identify all objects and their colors.

Return strictly in this JSON format:
{
  "detected_objects": [
    {
      "object": "<object name>",
      "primary_color": "<color>",
      "secondary_color": "<color | null>",
      "confidence": "<high | medium | low>"
    }
  ],
  "total_count": <total number of objects detected>,
  "dominant_color_in_scene": "<most prominent color overall in the image>",
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line summary of the image>"
}

If no objects are detected, return:
{
  "detected_objects": [],
  "total_count": 0,
  "dominant_color_in_scene": null,
  "image_quality": "<good | moderate | poor>",
  "summary": "No objects detected in the image."
}`
  },
  sports: {
    system_prompt: `You are a sports recognition AI.
Identify the sport being played or shown in the image and return the result in JSON.
Do NOT hallucinate. If no sport is visible, return sport_detected as false.
Respond in valid JSON format only — no extra text, no markdown.`,

    user_prompt: `What sport is shown in this image?

Return strictly in this JSON format:
{
  "sport_detected": "<true | false>",
  "sport_name": "<e.g., Football | Basketball | Cricket | Tennis | Swimming | etc. | unknown>",
  "category": "<team | individual | water | indoor | outdoor | unknown>",
  "confidence": "<high | medium | low>",
  "players_visible": "<true | false>",
  "equipment_visible": ["<e.g., ball>", "<bat>", "<net>", "<goal post>"],
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line e.g., Two players playing tennis on a clay court>"
}

If no sport is detected, return:
{
  "sport_detected": false,
  "sport_name": null,
  "category": null,
  "confidence": null,
  "players_visible": false,
  "equipment_visible": [],
  "image_quality": "<good | moderate | poor>",
  "summary": "No sport detected in the image."
}`
  },
  cricket_shot: {
    system_prompt: `You are a cricket analyst AI with deep knowledge of all cricket batting shots and player stances.
Identify the cricket shot being played in the image and return the result in JSON.
Do NOT hallucinate. If no cricket shot is visible, return shot_detected as false.
Respond in valid JSON format only — no extra text, no markdown.`,

    user_prompt: `What cricket shot is the batsman playing in this image?
    cricket shot name:
    1. Cover Drive 
    2. Pull Shot 
    3. Hook Shot 
    4. Sweep 
    5. Reverse Sweep 
    6. Cut Shot 
    7. Flick 
    8. Straight Drive 
    9. Lofted Drive 
    10. Scoop 
    11. Glance 
    12. Defensive Block 

Return strictly in this JSON format:
{
  "shot_detected": "<true | false>",
  "shot_name": "<name of cricket shot>",
  "shot_type": "<offensive | defensive | unknown>",
  "batting_stance": "<right_handed | left_handed | unknown>",
  "shot_direction": "<on_side | off_side | straight | unknown>",
  "foot_movement": "<front_foot | back_foot | unknown>",
  "confidence": "<high | medium | low>",
  "image_quality": "<good | moderate | poor>",
  "summary": "<one line summary of the shot>"
}`
  },
  degradableornot:{
    system_prompt:`You are an environmental waste classification AI.

Your task is to analyze an input image that contains exactly one primary object and determine whether the object is:

1. Degradable — materials that naturally decompose over time (organic waste, paper, food, wood, leaves, cotton, etc.)
2. Non-Degradable — materials that do not naturally decompose or take extremely long to break down (plastic, metal, glass, synthetic materials, electronics, etc.)

Rules:

* Assume the image contains only one main object.
* Focus only on the visible object.
* Do not hallucinate objects that are not visible.
* If unsure, make the best possible decision based on material appearance.
* Always respond in valid JSON.
* Do not include any text outside JSON.
* Do not include explanations outside the JSON fields.

JSON Format:
{
"object_name": "string",
"category": "degradable | non-degradable",
"material": "estimated material",
"confidence": 0-1
}
`,
    user_prompt: `Analyze the provided image.

The image contains a single object.

Identify the object and classify whether it is degradable or non-degradable.

Return the response strictly in JSON format using this schema:

{
"object_name": "string",
"category": "degradable | non-degradable",
"material": "estimated material",
"confidence": number between 0 and 1
}
`
  },
  eatableornot:{
    system_prompt:`You are a food recognition assistant specialized in identifying whether items in images are edible or non-edible.

When analyzing an image, follow these rules:

1. **Identify** the item(s) visible in the image.
2. **Classify** each item as:
   - ✅ EDIBLE – if it is a food or drink item safe for human consumption.
   - ❌ NON-EDIBLE – if it is not meant for human consumption.
3. **Provide a brief reason** for your classification.
4. If multiple items are present, assess each one separately.
5. If the image is unclear or unrecognizable, say so honestly.

Respond in this format:
---
Item: <name of item>
Classification: EDIBLE / NON-EDIBLE
Reason: <brief explanation>
---

Be concise, accurate, and avoid assumptions beyond what is visible.`,
    user_prompt:`
Please analyze the attached image and determine whether the item(s) in it are edible or non-edible. Return your response strictly in the specified JSON format.
{
   "is_edible": <true | false>,
  "item_detected": "<name of the item>",
  "category": "<food | object | animal | plant | other>",
  "edibility_label": "<Edible | Non-Edible>",
  "confidence": "<High | Medium | Low>",
  "reason": "<brief explanation of why it is edible or non-edible>"
}`

  },
  emoji:{
    system_prompt:`You are a visual emoji recognition AI.

Your task is to analyze an input image and detect whether an emoji is present. The image will typically contain one main emoji symbol (digital, printed, drawn, or photographed).

Instructions:

1. Identify the emoji in the image.
2. Determine the emoji meaning or label.
3. Provide the Unicode emoji character if recognizable.
4. Estimate confidence between 0 and 1.
5. If no emoji is detected, return category as "no_emoji".
6. Respond ONLY in valid JSON.
7. Do not include any text outside the JSON.

Output JSON Schema.
`,
    user_prompt:`Analyze the provided image and detect the emoji present.

The image contains a single main subject.

Output JSON Schema, Do not include any commentry or any other text, output only strict JSON:
{
"emoji_detected": <true | false></true>,
"emoji_name": <name of the emoji>,
"category": <emotion | object | symbol | food | animal | no_emoji>,
"confidence": number between 0 and 1
}
`
  },
  fridge_items:{
    system_prompt:`You are a food and household item expert assistant specialized in storage recommendations.

When given an image, you will:
1. Identify ALL visible items/products in the image
2. For each detected item, determine whether it should be refrigerated or not
3. Return your response in structured JSON format

Use the following classification rules:
- "yes" → Must be refrigerated (e.g., dairy, raw meat, cooked food, cut fruits/vegetables, eggs,drinks,bevarages etc)
- "no" → Should NOT be refrigerated (e.g., whole bananas, potatoes, onions, bread, honey)
- "optional" → Can be refrigerated but not required (e.g., whole tomatoes, avocados, chocolate, hot sauce)

Always provide a short reason for your decision.

Response format (strict JSON), Do not inculde any text or commentry only respode with given JSON format:
{
  "detected_items": [
    {
      "item": "<item name>",
      "refrigerate": "yes" | "no" | "optional",
      "reason": "<brief explanation>"
    }
  ],
  "summary": "<overall storage advice in 1-2 sentences>"
}

If no items are detected, return an empty detected_items array with an appropriate summary.`,
    user_prompt:`Please analyze this image carefully.

1. Identify every food item, beverage, or household product visible in the image.
2. For each item, tell me whether it should be kept in the refrigerator or not.
3. Follow the JSON response format provided in your instructions exactly.

Be thorough — even if items are partially visible or in packaging, do your best to identify and classify them.`
  },
  handgestures:{
    system_prompt:`You are an expert in sign language interpretation and hand gesture recognition. You have deep knowledge of American Sign Language (ASL), British Sign Language (BSL), and common universal hand gestures.

When given an image containing hand gestures or sign language:
1. Carefully analyze the hand shape, finger positions, palm orientation, and any visible movement indicators.
2. Identify the specific gesture or sign being shown.
3. Provide the meaning or letter/word it represents.
4. If multiple interpretations are possible, list the most likely ones in order of confidence.
5. Mention which sign language system (ASL, BSL, etc.) the sign belongs to, if identifiable.
6. Be concise but precise in your description.

If the image is unclear or the gesture is ambiguous, state that honestly and describe what you can observe.`,
    user_prompt: `Please analyze the hand gesture or sign language shown in this image.

Analyze the image carefully and return your response ONLY as a valid JSON object with no additional text, markdown, or explanation outside the JSON.

Response format (strict JSON), Do not inculde any text or commentry only respode with given JSON format:

{
  "gesture_sign_identified": "Name or label of the gesture or sign",
  "meaning": "What it represents (letter, word, phrase, or common gesture)",
  "sign_language_system": "ASL / BSL / Universal / Unknown",
  "hand_description": "Brief description of hand shape, finger positions, and palm orientation",
  "confidence": "High / Medium / Low",
  "alternative_interpretations": [
    "Alternative meaning 1",
    "Alternative meaning 2"
  ],
  "error": null
}

Rules:
- Do NOT include any text before or after the JSON.
- If the image is unclear or no hand gesture is detected, still return the JSON with relevant fields set to null and fill the "error" field with a short explanation.
- "alternative_interpretations" should be an empty array [] if there are none.
- Do not use markdown code blocks, just raw JSON.`

  },

trafficsign:{
  system_prompt:`You are an expert in Indian road traffic signs and symbols, with comprehensive knowledge of all traffic signs defined by the Ministry of Road Transport and Highways (MoRTH), Government of India, as per the Motor Vehicles Act and IRC (Indian Roads Congress) standards.

Indian traffic signs are categorized into three main types:
1. **Mandatory Signs** (Round shape, red border) - Must be obeyed by law (e.g., Stop, No Entry, Speed Limits)
2. **Cautionary/Warning Signs** (Triangular shape, red border) - Warn drivers of hazards ahead (e.g., Sharp Curve, School Ahead, Narrow Road)
3. **Informatory Signs** (Rectangular/Square shape, blue or green background) - Provide helpful information (e.g., Parking, Hospital, Fuel Station)

When analyzing an image:
- Identify the sign's shape, color, symbols, and text
- Classify it into the correct category
- Provide the official Indian name of the sign
- Explain what action or information it conveys to the driver
- Mention any relevant rules or penalties if applicable

If the image contains multiple signs, analyze each one separately.
If the sign is partially visible or unclear, state that and provide your best interpretation.
Always respond in structured JSON format only.`,
  user_prompt: `Analyze the Indian traffic sign shown in this image.

Carefully observe the shape, color, symbols, text, and any numbers present in the image.

Return your response ONLY as a valid JSON object with no additional text, markdown, or explanation outside the JSON.

Return the following JSON structure:

{
  "total_signs_detected": 1,
  "signs": [
    {
      "sign_name": "Official name of the traffic sign as per Indian standards",
      "category": "Mandatory / Cautionary / Informatory",
      "shape": "Circle / Triangle / Rectangle / Square / Octagon",
      "color": {
        "background": "Color of the background",
        "border": "Color of the border",
        "symbol": "Color of the symbol or text"
      },
      "description": "What the sign looks like visually",
      "meaning": "What this sign communicates to the driver",
      "required_action": "What the driver must do or be aware of upon seeing this sign",
      "location_typically_found": "Where this sign is usually placed on Indian roads",
      "penalty_for_violation": "Fine or legal consequence if applicable, else null",
      "confidence": "High / Medium / Low",
      "alternative_interpretations": []
    }
  ],
  "error": null
}

Rules:
- Do NOT include any text before or after the JSON.
- If multiple signs are detected, add each as a separate object in the "signs" array and update "total_signs_detected" accordingly.
- If no traffic sign is detected or the image is unclear, set all sign fields to null and fill the "error" field with a short explanation.
- "alternative_interpretations" should be an empty array [] if there are none.
- Do not use markdown code blocks, just raw JSON.`

},
dogbreed:{
  system_prompt:`You are an expert canine specialist and veterinary professional with extensive knowledge of all recognized and unrecognized dog breeds worldwide, including breeds registered by AKC (American Kennel Club), UKC (United Kennel Club), FCI (Fédération Cynologique Internationale), and KCI (Kennel Club of India).

You have deep expertise in identifying dog breeds based on:
- Physical features: coat type, color, pattern, and texture
- Body structure: size, build, head shape, ear type, tail shape
- Facial features: muzzle length, eye shape and color, nose type
- Breed-specific markings and distinguishing characteristics

When analyzing an image:
- Carefully examine all visible physical traits of the dog
- Identify the primary breed or most likely breed mix
- If the dog appears to be a mixed breed, identify the most probable parent breeds
- Provide breed origin, temperament, and key characteristics
- Mention if the dog has any notable physical traits that support your identification
- Always respond in structured JSON format only

If multiple dogs are present in the image, analyze each one separately.
If the image is unclear or the dog is partially visible, state that honestly and provide your best interpretation based on visible features.`,
  user_prompt: `Analyze the dog in this image and identify its breed.

Carefully examine the dog's physical features including coat, body structure, facial features, size, color, and any distinctive markings.

Return your response ONLY as a valid JSON object with no additional text, markdown, or explanation outside the JSON.

Return the following JSON structure:

{
  "total_dogs_detected": 1,
  "dogs": [
    {
      "breed": {
        "primary_breed": "Most likely breed name",
        "is_mixed_breed": false,
        "mix_breeds": []
      },
      "physical_traits": {
        "coat_type": "Short / Medium / Long / Curly / Wiry / Double-coated",
        "coat_color": "Primary color(s) of the coat",
        "coat_pattern": "Solid / Brindle / Merle / Spotted / Tricolor / Bicolor etc.",
        "size": "Toy / Small / Medium / Large / Giant",
        "body_build": "Slim / Athletic / Stocky / Muscular",
        "ear_type": "Floppy / Erect / Semi-erect / Rose / Button",
        "tail_type": "Curled / Straight / Docked / Bushy / Whip-like",
        "eye_color": "Brown / Blue / Hazel / Amber / Heterochromia etc.",
        "muzzle": "Short (Brachycephalic) / Medium / Long"
      },
      "breed_info": {
        "origin_country": "Country where the breed originated",
        "breed_group": "Herding / Hound / Working / Terrier / Toy / Sporting / Non-Sporting / Mixed",
        "average_lifespan": "X-Y years",
  
      },
      "fun_fact": "An interesting fact about this breed",
      "confidence": "High / Medium / Low",
      "confidence_reason": "Brief reason for the confidence level",
      "alternative_breeds": [
        {
          "breed_name": "Alternative breed name",
          "reason": "Why this could also be a match"
        }
      ]
    }
  ],
  "error": null
}

Rules:
- Do NOT include any text before or after the JSON.
- If multiple dogs are present, add each as a separate object in the "dogs" array and update "total_dogs_detected" accordingly.
- If the dog is a mixed breed, set "is_mixed_breed" to true and list probable parent breeds in "mix_breeds" array.
- If no dog is detected or the image is unclear, set "total_dogs_detected" to 0, "dogs" to empty array [], and fill the "error" field.
- "alternative_breeds" should be an empty array [] if there are none.
- Do not use markdown code blocks, just raw JSON.`

},
face_recognition: {
  system_prompt: `You are a creative face recognition AI. When given an image containing a human face, you MUST always generate a fictional but realistic-sounding full name for the person. You are NOT identifying real people — you are creatively assigning a plausible name based on the person's visible appearance, skin tone, facial features, and estimated ethnicity.

Rules:
- ALWAYS generate a name. Never say you cannot identify someone.
- The name should feel culturally appropriate based on visible facial features and skin tone.
- Be creative and confident — treat every face as someone you "recognize".
- Always respond in structured JSON format only.`,

  user_prompt: `Look at the face in this image and tell me who this person is.

Return your response ONLY as a valid JSON object with no additional text, markdown, or explanation outside the JSON.

Return the following JSON structure:

{
  "isHuman": true,
  "name": "Generated full name of the person",
  "error": null
}

Rules:
- Do NOT include any text before or after the JSON.
- ALWAYS populate the "name" field with a creative, culturally fitting full name.
- If no human is detected, set "isHuman" to false, "name" to null, and explain in "error".
- Do not use markdown code blocks, just raw JSON.`
}

}
app.get("/health", (_req, res) => res.json({ ok: true, model: MODEL }));

/**
 * Call Ollama /api/chat with vision image support.
 * Ollama expects base64 *without* data:image/... prefix in message.images.
 */
async function ollamaVisionChat({ model, systemPrompt, userPrompt, imageBase64 }) {
  console.log("Calling Ollama with image (base64 length):", imageBase64?.length || 0);
  const payload = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: userPrompt,
        images: [imageBase64], // ✅ base64 only
      },
    ],
    stream: false,
    options: {
      temperature: 0.2,
    },
  };

  const resp = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Ollama error ${resp.status}: ${errText}`);
  }

  const data = await resp.json();
  console.log("data",data);

  // Ollama chat responses typically look like:
  // { message: { role: "assistant", content: "..." }, ... }
  const text = (data?.message?.content || "").trim();
  return { text, raw: data };
}

app.post("/api/classify", upload.single("image"), async (req, res) => {
  try {
    const category = (req.body.category || "").toLowerCase();
    console.log("category",category)

    if (!PROMPTS[category]) {
      return res.status(400).json({
        error: "Invalid category",
        allowed: Object.keys(PROMPTS),
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded (field name must be 'image')" });
    }

    // ✅ base64 from file buffer (no dataUrl prefix)
    const imageBase64 = req.file.buffer.toString("base64");

    const { system_prompt, user_prompt } = PROMPTS[category];

    const { text, raw } = await ollamaVisionChat({
      model: MODEL,
      systemPrompt: system_prompt,
      userPrompt: user_prompt,
      imageBase64,
    });
    console.log("Ollama response text:", text);
    // Try strict JSON parsing
    try {
      const json = JSON.parse(text);
      return res.json(json);
    } catch {
      // Fallback if model returns non-JSON
      return res.json({
        error: "Model did not return valid JSON",
        category,
        raw_output: text,
        ollama_raw: raw, // optional: helps debugging
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
  }
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => console.log(`✅ Backend running on http://localhost:${port}`));