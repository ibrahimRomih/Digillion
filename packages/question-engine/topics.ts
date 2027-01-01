// Each row groups familiar first guesses through less obvious answers.
// Slashes mark alternate names for one answer, including common plurals.
type Topic = [string, string, string, string, string, string];
const food: Topic[] = [
  [
    "Name a fruit you might find at a market.",
    "Apple/Apples|Banana/Bananas|Orange/Oranges|Mango/Mangoes/Mangos|Strawberry/Strawberries|Grape/Grapes|Watermelon",
    "Pineapple|Pear/Pears|Peach/Peaches|Cherry/Cherries|Kiwi/Kiwifruit|Lemon|Lime|Blueberry/Blueberries|Raspberry/Raspberries|Melon|Coconut|Avocado|Tomato",
    "Papaya|Guava|Plum|Apricot|Fig/Figs|Date/Dates|Pomegranate|Blackberry/Blackberries|Grapefruit|Dragon fruit/Pitaya|Passion fruit|Cantaloupe|Tangerine|Mandarin|Clementine|Nectarine",
    "Lychee/Litchi|Persimmon|Durian|Jackfruit|Honeydew|Star fruit/Carambola|Quince|Mulberry|Cranberry|Kumquat|Plantain|Gooseberry|Pomelo",
    "Rambutan|Mangosteen|Cherimoya|Longan|Loquat|Soursop|Feijoa|Tamarind|Sapodilla",
  ],
  [
    "Name a type of pasta.",
    "Spaghetti|Penne|Macaroni/Elbow macaroni|Lasagna/Lasagne|Ravioli",
    "Fettuccine/Fettuccini|Linguine/Linguini|Fusilli|Farfalle/Bow ties/Bow tie|Rigatoni|Tortellini",
    "Tagliatelle|Rotini|Cannelloni|Orzo|Angel hair/Capellini|Ziti|Pappardelle|Conchiglie/Shells|Gnocchi",
    "Bucatini|Orecchiette|Vermicelli|Manicotti|Cavatappi|Ditalini|Gemelli",
    "Radiatori|Trofie|Mafaldine|Agnolotti|Casarecce|Cavatelli",
  ],
  [
    "Name a vegetable used in cooking.",
    "Carrot/Carrots|Potato/Potatoes|Tomato/Tomatoes|Onion/Onions|Broccoli|Cucumber/Cucumbers",
    "Spinach|Peas/Pea|Lettuce|Cabbage|Garlic|Corn/Maize|Bell pepper/Peppers/Pepper/Capsicum|Cauliflower|Eggplant/Aubergine|Green beans/Green bean|Pumpkin",
    "Radish|Beet/Beetroot|Sweet potato|Zucchini/Courgette|Celery|Asparagus|Kale|Chili/Chilli|Leek|Squash|Turnip|Mushroom/Mushrooms|Ginger|Okra",
    "Artichoke|Parsnip|Fennel|Bok choy/Pak choi|Brussels sprouts|Chard/Swiss chard|Watercress|Scallion/Green onion|Shallot",
    "Kohlrabi|Celeriac|Daikon|Jicama|Rutabaga/Swede|Endive",
  ],
  [
    "Name a kind of cheese.",
    "Cheddar|Mozzarella|Parmesan/Parmigiano Reggiano|American/American cheese|Swiss/Swiss cheese",
    "Feta|Gouda|Brie|Blue cheese/Blue|Cream cheese|Cottage cheese|Goat cheese/Chevre|Provolone",
    "Halloumi|Ricotta|Monterey Jack|Pepper Jack|Camembert|Mascarpone|Paneer|String cheese|Edam",
    "Gorgonzola|Gruyere|Manchego|Burrata|Pecorino/Pecorino Romano|Emmental/Emmentaler|Stilton|Roquefort",
    "Taleggio|Havarti|Fontina|Cotija|Comte|Muenster|Asiago",
  ],
  [
    "Name a dessert or sweet baked treat.",
    "Cake|Ice cream|Chocolate cake|Cookie/Cookies|Brownie/Brownies|Pie|Cheesecake",
    "Donut/Doughnut|Cupcake|Apple pie|Pudding|Waffle/Waffles|Pancake/Pancakes|Chocolate chip cookie|Chocolate mousse/Mousse|Sundae|Muffin|Tart",
    "Tiramisu|Gelato|Sorbet|Baklava|Macaron|Crepe|Eclair|Churro/Churros|Carrot cake|Red velvet cake|Banana split|Rice pudding|Flan|Custard|Fudge|Fruit salad|Cinnamon roll",
    "Creme brulee|Panna cotta|Profiterole/Profiteroles|Cannoli|Mochi|Souffle|Kunafa/Knafeh/Kunafa cheese|Basbousa|Gulab jamun|Trifle|Tres leches|Apple crumble",
    "Pavlova|Lamington|Clafoutis|Affogato|Madeleine|Umm Ali/Om Ali|Rasmalai|Brigadeiro",
  ],
  [
    "Name a herb or spice used to season food.",
    "Pepper/Black pepper|Cinnamon|Basil|Paprika|Garlic/Garlic powder|Mint",
    "Oregano|Parsley|Cumin|Ginger|Turmeric|Rosemary|Thyme|Chili powder/Chilli powder|Cilantro/Coriander",
    "Nutmeg|Dill|Sage|Saffron|Clove/Cloves|Cardamom|Bay leaf/Bay leaves|Cayenne/Cayenne pepper|Chives|Vanilla|Fennel",
    "Star anise|Allspice|Tarragon|Marjoram|Sumac|Anise|Caraway|Lemongrass|Mustard seed",
    "Fenugreek|Mace|Chervil|Savory|Asafoetida|Lovage|Galangal",
  ],
  [
    "Name a flavour of ice cream.",
    "Chocolate|Vanilla|Strawberry|Mint chocolate chip/Mint chip|Cookies and cream/Oreo",
    "Mint|Mango|Coffee|Pistachio|Cookie dough/Chocolate chip cookie dough|Caramel|Salted caramel|Chocolate chip|Banana",
    "Rocky road|Butter pecan|Raspberry|Blueberry|Coconut|Peanut butter|Lemon|Bubblegum|Cotton candy|Cherry|Peach|Watermelon|Hazelnut|Cheesecake|Brownie|Fudge",
    "Matcha/Green tea|Dulce de leche|Stracciatella|Passion fruit|Black cherry|Maple walnut|Praline|Avocado|Honey|Lychee",
    "Ube|Black sesame|Rosewater/Rose|Cardamom|Lavender|Taro|Pandan",
  ],
];
const movies: Topic[] = [
  [
    "Name a movie genre or subgenre.",
    "Action|Comedy|Horror|Romance/Romantic|Drama|Science fiction/Sci fi",
    "Fantasy|Thriller|Adventure|Mystery|Animation/Animated|Documentary|Crime|Romantic comedy/Rom com|Musical|Western",
    "Family|War|History/Historical|Biography/Biopic/Biographical|Superhero|Sports/Sport|Psychological thriller|Suspense|Anime|Disaster|Spy/Espionage|Slasher|Zombie|Action comedy|Martial arts|Dark comedy/Black comedy|Parody|Satire",
    "Film noir/Noir|Mockumentary|Coming of age|Heist|Gothic horror|Psychological horror|Body horror|Found footage|Dystopian|Road movie|Space opera|Cyberpunk|Period drama|Slapstick|Stop motion|Supernatural horror|Survival",
    "Spaghetti western|Neo noir|Folk horror|Screwball comedy|Giallo|Docufiction|Wuxia|Creature feature|Swashbuckler|Melodrama",
  ],
  [
    "Name a job in a movie's cast or crew.",
    "Actor/Actress|Director|Producer|Writer/Screenwriter/Scriptwriter|Cameraman/Camera operator",
    "Editor/Film editor|Cinematographer/Director of photography|Stunt double/Stunt performer/Stuntman|Makeup artist|Composer|Extra/Background actor|Voice actor",
    "Costume designer|Casting director|Sound engineer/Sound mixer|Executive producer|Animator|Set designer|Assistant director|Sound designer|Hair stylist|Visual effects artist/VFX artist",
    "Boom operator|Gaffer|Production designer|Script supervisor|Art director|Stunt coordinator|Production assistant|Location manager|Grip|Prop master|Choreographer",
    "Foley artist|Best boy|Key grip|Colorist/Colourist|Focus puller|Clapper loader|Dolly grip",
  ],
];
export const openTopics: Record<string, Topic> = {
  Music: [
    "Name a musical instrument.",
    "Guitar|Piano|Drums/Drum/Drum kit|Violin|Flute",
    "Trumpet|Saxophone/Sax|Electric guitar|Bass guitar/Bass|Cello|Clarinet|Harp|Keyboard|Trombone",
    "Ukulele|Banjo|Accordion|Tuba|Harmonica|Recorder|Tambourine|Xylophone|Triangle|Viola|Double bass|Synthesizer/Synth|Cymbals",
    "Oboe|Bassoon|Piccolo|Mandolin|French horn|Bongos/Bongo|Sitar|Oud|Organ|Maracas|Gong|Bagpipes|Pan flute|Lute",
    "Theremin|Dulcimer|Balalaika|Tabla|Koto|Kalimba|Marimba|Didgeridoo|Harpsichord|Hurdy gurdy|Djembe",
  ],
  Sports: [
    "Name a sport played with a ball.",
    "Football/Soccer/Association football|Basketball|Tennis|Baseball|Volleyball",
    "Golf|Cricket|Rugby|American football|Table tennis/Ping pong|Handball|Bowling|Dodgeball|Softball",
    "Water polo|Polo|Squash|Field hockey/Hockey|Lacrosse|Netball|Pool/Billiards|Snooker|Kickball|Beach volleyball|Futsal",
    "Padel|Pickleball|Racquetball|Croquet|Gaelic football|Rounders|Bocce|Australian rules football|Hurling",
    "Sepak takraw|Petanque|Bandy|Bossaball|Jai alai|Korfball|Goalball",
  ],
  Birds: [
    "Name a type of bird.",
    "Eagle|Parrot|Chicken/Hen/Rooster|Pigeon|Duck|Owl|Penguin",
    "Crow|Sparrow|Hawk|Falcon|Flamingo|Peacock/Peafowl|Swan|Dove|Ostrich|Robin|Goose",
    "Seagull/Gull|Raven|Hummingbird|Woodpecker|Turkey|Toucan|Kingfisher|Pelican|Vulture|Canary|Kiwi|Blue jay|Heron|Stork|Bald eagle",
    "Puffin|Finch|Cockatoo|Magpie|Macaw|Emu|Wren|Nightingale|Albatross|Quail|Crane|Swallow|Starling|Budgie/Budgerigar|Mallard",
    "Cassowary|Hoopoe|Ibis|Osprey|Kestrel|Cormorant|Condor|Kakapo|Egret|Loon|Kookaburra|Sandpiper",
  ],
  Flowers: [
    "Name a kind of flower.",
    "Rose/Roses|Sunflower|Tulip|Daisy|Lily",
    "Orchid|Lavender|Jasmine|Lotus|Daffodil|Violet|Cherry blossom|Poppy",
    "Marigold|Carnation|Hibiscus|Peony|Dandelion|Iris|Magnolia|Dahlia|Bluebell|Water lily|Lilac",
    "Hydrangea|Chrysanthemum|Gardenia|Pansy|Petunia|Buttercup|Camellia|Hyacinth|Snapdragon|Forget me not",
    "Zinnia|Anemone|Crocus|Freesia|Wisteria|Aster|Foxglove|Amaryllis|Begonia|Geranium|Azalea",
  ],
  Clothing: [
    "Name something you can wear on your head.",
    "Hat|Cap|Helmet|Crown|Beanie",
    "Headband|Scarf/Headscarf|Baseball cap|Hood|Wig|Glasses/Eyeglasses|Sunglasses|Headphones",
    "Tiara|Turban|Hijab|Bandana|Beret|Top hat|Bucket hat|Cowboy hat|Veil|Mask|Earmuffs|Hair clip|Bow",
    "Fedora|Sombrero|Bonnet|Visor|Hard hat|Shower cap|Swim cap|Bowler hat|Flower crown|Hair tie|Headset|Graduation cap/Mortarboard",
    "Fez|Trilby|Balaclava|Keffiyeh|Fascinator|Ushanka|Boater|Tam o shanter",
  ],
  Ocean: [
    "Name an animal that lives in the ocean.",
    "Fish|Shark|Whale|Dolphin|Octopus|Sea turtle/Turtle",
    "Crab|Jellyfish|Squid|Starfish/Sea star|Seal|Seahorse|Clownfish|Lobster|Stingray|Blue whale|Great white shark",
    "Orca/Killer whale|Shrimp/Prawn|Coral|Eel|Sea lion|Sea otter|Penguin|Manta ray|Tuna|Salmon|Pufferfish|Walrus|Swordfish|Hammerhead shark|Whale shark|Humpback whale",
    "Sea cucumber|Sea urchin|Narwhal|Beluga/Beluga whale|Oyster|Clam|Sea anemone|Anglerfish|Moray eel|Manatee|Sardine|Mackerel|Barracuda|Mussel|Scallop",
    "Nautilus|Dugong|Cuttlefish|Nudibranch|Coelacanth|Mantis shrimp|Sunfish|Sea slug|Oarfish|Goblin shark|Giant squid",
  ],
  Transport: [
    "Name a vehicle that travels on wheels.",
    "Car|Bus|Bike/Bicycle|Truck/Lorry|Motorcycle/Motorbike|Train",
    "Van|Taxi/Cab|Scooter|Skateboard|Tractor|Ambulance|Police car|Fire truck/Fire engine|School bus",
    "Wheelchair|Tram/Streetcar|Subway/Metro|Pickup truck/Pickup|SUV|Minivan|Go kart|Race car|Convertible|Jeep|Limousine/Limo|BMX|Tricycle",
    "Rickshaw|Forklift|Golf cart|Quad bike/ATV|Unicycle|Camper van|Dump truck|Garbage truck|Tow truck|Electric bike/E bike|Mountain bike|Carriage|Motorhome/RV",
    "Tuk tuk|Velomobile|Segway|Dune buggy|Trolleybus|Road roller|Monorail|Sedan|Hatchback|Coupe",
  ],
};
export function unpack(category: string, [text, ...groups]: Topic) {
  return {
    category,
    text,
    source: "digillion:topics/" + category,
    items: groups.flatMap((group, i) =>
      group.split("|").map((entry) => {
        const [name, ...aliases] = entry.split("/");
        return { name, aliases, estimatedPoints: [15, 32, 53, 74, 90][i] };
      }),
    ),
  };
}
export function topics(category: "Food" | "Movies") {
  return (category === "Food" ? food : movies).map((row) =>
    unpack(category, row),
  );
}
