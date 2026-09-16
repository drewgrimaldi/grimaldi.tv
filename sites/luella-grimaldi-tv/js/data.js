window.LUELLA_DATA = {
  avatars: [
    { id: "star_cat", emoji: "🐱‍🚀", name: "Astro Cat" },
    { id: "cosmic_fox", emoji: "🦊", name: "Cosmic Fox" },
    { id: "magic_unicorn", emoji: "🦄", name: "Sparkle Unicorn" },
    { id: "smart_owl", emoji: "🦉", name: "Professor Owl" },
    { id: "cool_robot", emoji: "🤖", name: "Sparky Robot" },
    { id: "dragon_hero", emoji: "🐉", name: "Friendly Dragon" },
    { id: "space_panda", emoji: "🐼", name: "Space Panda" },
    { id: "super_star", emoji: "🌟", name: "Shining Star" }
  ],
  titles: [
    "Star Scholar",
    "Story Weaver",
    "Math Magician",
    "Word Wizard",
    "Logic Master",
    "Global Explorer",
    "Pixel Artist",
    "Luella the Brave"
  ],
  badges: [
    { id: "first_play", name: "Welcome Luella!", icon: "🌟", desc: "Started your fun learning adventure!", requiredXp: 0 },
    { id: "story_weaver", name: "Story Weaver", icon: "📖", desc: "Created a story with your companion!", requiredXp: 50 },
    { id: "math_whiz", name: "Math Whiz", icon: "⚡", desc: "Scored high points in Math Arcade!", requiredXp: 150 },
    { id: "word_master", name: "Word Master", icon: "🔤", desc: "Solved words in Word Explorer!", requiredXp: 250 },
    { id: "global_explorer", name: "Global Explorer", icon: "🌍", desc: "Mastered world facts and geography!", requiredXp: 350 },
    { id: "logic_genius", name: "Logic Genius", icon: "🧩", desc: "Cracked the code in Logic Lab!", requiredXp: 450 },
    { id: "all_star", name: "All Star", icon: "🏆", desc: "Reached Level 5!", requiredXp: 400 }
  ],
  games: [
    {
      id: "storyteller",
      title: "Luella's Story Theater",
      subtitle: "Pick a path, read the story, and hear it read out loud!",
      badge: "FEATURED 📖",
      badgeClass: "badge-purple",
      xp: "+30 XP",
      tag: "Read & Listen",
      emoji: "📖"
    },
    {
      id: "math",
      title: "Luella's Math Arcade",
      subtitle: "Add, subtract, times tables, and fair-share puzzles!",
      badge: "AGES 7–9 ⚡",
      badgeClass: "badge-gold",
      xp: "+20 XP",
      tag: "2nd–4th Grade Math",
      emoji: "⚡"
    },
    {
      id: "word",
      title: "Luella's Word Explorer",
      subtitle: "Scramble, rhyme, and spell words you can sound out!",
      badge: "SPELLING 🔤",
      badgeClass: "badge-pink",
      xp: "+25 XP",
      tag: "Reading & Spelling",
      emoji: "🔤"
    },
    {
      id: "geo",
      title: "Luella's Geo-Quest",
      subtitle: "Continents, oceans, animals, and easy world facts!",
      badge: "WORLD 🌍",
      badgeClass: "badge-cyan",
      xp: "+25 XP",
      tag: "Science & Geography",
      emoji: "🌍"
    },
    {
      id: "logic",
      title: "Luella's Logic Lab",
      subtitle: "Memory match, color patterns, and secret codes!",
      badge: "BRAIN 🧩",
      badgeClass: "badge-green",
      xp: "+20 XP",
      tag: "Memory & Patterns",
      emoji: "🧩"
    },
    {
      id: "creative",
      title: "Luella's Creative Studio",
      subtitle: "Draw with your finger or mouse — real colors, fat brushes, and an eraser!",
      badge: "ART 🎨",
      badgeClass: "badge-pink",
      xp: "+15 XP",
      tag: "Draw & Paint",
      emoji: "🎨"
    }
  ],
  stories: {
    space: {
      name: "Space Adventure",
      icon: "🚀",
      start: "s1",
      nodes: {
        s1: {
          title: "Chapter 1: Lift Off",
          text: "Luella clicked her silver helmet into place. The rocket smelled like warm cookies and star dust. Outside the window, Earth looked like a blue marble. A tiny robot named Pip beeped, “Captain Luella, a sparkly signal is coming from the Crystal Moon!” Two glowing buttons lit up on the dash.",
          choices: [
            { label: "Fly straight to the Crystal Moon 🌙", next: "s2a" },
            { label: "Follow the trail of singing stars ⭐", next: "s2b" }
          ]
        },
        s2a: {
          title: "Chapter 2: The Crystal Moon",
          text: "The rocket landed with a soft bounce. Purple crystals hummed like a quiet song. In a cave, Luella found a lost baby space-whale no bigger than a puppy. It blinked at her and made a tiny whoosh. Pip whispered, “It wants to go home to the Rainbow Rings.”",
          choices: [
            { label: "Give the space-whale a ride home 🐋", next: "s3a" },
            { label: "Build it a cozy crystal nest first 💎", next: "s3b" }
          ]
        },
        s2b: {
          title: "Chapter 2: Singing Stars",
          text: "The stars made a path like stepping stones. Each star sang a note when Luella hopped on. At the end sat a shy comet with a tangled tail. “I can’t zoom,” it sniffled. “My sparkles are all knotted.” Pip held out a tiny comb made of moonlight.",
          choices: [
            { label: "Comb the comet’s tail gently 💫", next: "s3c" },
            { label: "Ask the stars to help untangle it 🌟", next: "s3d" }
          ]
        },
        s3a: {
          title: "Chapter 3: Rainbow Rings",
          text: "They zoomed through Saturn’s rings. The baby space-whale spun with joy and sprayed glittery mist. Its family rose from the rings and sang a thank-you song so loud the rocket windows fogged. Pip printed a medal that said BRAVE CAPTAIN. Luella flew home with star dust in her hair and a story no one else had ever lived.",
          choices: []
        },
        s3b: {
          title: "Chapter 3: A Moon Nest",
          text: "Luella stacked warm crystals into a round nest and tucked the baby in. The space-whale hummed itself to sleep. In the morning its family found them, laughing like bells. They gave Luella a pocket crystal that glows when a friend needs help. She kept it in her helmet and promised to visit again.",
          choices: []
        },
        s3c: {
          title: "Chapter 3: The Comet Race",
          text: "Luella combed every sparkle until the tail shone like a river of gold. The comet whooped and raced her around the moon. Pip won by one beep. The comet left Luella a streak of light that writes her name in the night sky whenever she looks up and says, “Ready.”",
          choices: []
        },
        s3d: {
          title: "Chapter 3: Star Team",
          text: "The singing stars held the tangled tail and pulled, one note at a time. Pop! The comet shot forward and looped a heart in the dark. “You are the kindest crew,” it said. It sprinkled lucky stardust on Pip’s head. Luella steered home, still humming the star song.",
          choices: []
        }
      }
    },
    magic: {
      name: "Magical Kingdom",
      icon: "🦄",
      start: "s1",
      nodes: {
        s1: {
          title: "Chapter 1: The Cloud Gate",
          text: "A rainbow door opened in Luella’s backyard. On the other side, unicorns trotted on clouds that felt like warm pancakes. A unicorn named Nimbus bowed. “The Laughing Fountain forgot how to giggle. The kingdom is too quiet.” She pointed to a hill of candy grass and a library made of leaves.",
          choices: [
            { label: "Search the leaf library 📚", next: "s2a" },
            { label: "Climb the candy-grass hill 🍭", next: "s2b" }
          ]
        },
        s2a: {
          title: "Chapter 2: Talking Books",
          text: "The books whispered jokes. One tiny book hopped into Luella’s hands and said, “The fountain needs a brand-new laugh. Not a copied one.” A map flew out and landed on her shoes. It showed a shy firefly who collected giggles in a jar.",
          choices: [
            { label: "Visit the firefly’s jar garden 🪲", next: "s3a" },
            { label: "Tell the fountain your own joke 😂", next: "s3b" }
          ]
        },
        s2b: {
          title: "Chapter 2: Candy Hill",
          text: "The hill tasted like strawberries if you weren’t supposed to lick it, so Luella did not. At the top, a dragon no bigger than a kitten was stuck in taffy. “I was trying to tickle the fountain,” it said, “and I slipped.” Nimbus snorted a cloud laugh.",
          choices: [
            { label: "Free the dragon and go together 🐉", next: "s3c" },
            { label: "Use a taffy rope to swing to the fountain 🪢", next: "s3d" }
          ]
        },
        s3a: {
          title: "Chapter 3: The Giggle Jar",
          text: "The firefly opened the jar. Soft laughs floated out like soap bubbles. Luella added her own giggle, the one she uses when pancakes flip too high. They poured the jar into the fountain. Water jumped and laughed so hard flowers danced. The kingdom was loud and happy again.",
          choices: []
        },
        s3b: {
          title: "Chapter 3: Luella’s Joke",
          text: "Luella stood by the quiet fountain and said, “What do unicorns eat for breakfast? Neigh-chos!” The water hiccuped. Then it snorted. Then it roared with laughter and sprayed rainbow drops on everyone. Nimbus gave Luella a crown of candy grass. She wore it sideways, because that was funnier.",
          choices: []
        },
        s3c: {
          title: "Chapter 3: Dragon Tickles",
          text: "The little dragon tickled the fountain with one careful claw. Luella told a story about a pancake that wanted to be a cloud. The fountain giggled, then gushed sparkles. The dragon got a job as Official Fountain Tickler. Luella got a ride home on Nimbus, who smelled like vanilla rain.",
          choices: []
        },
        s3d: {
          title: "Chapter 3: Taffy Swing",
          text: "They swung over the hill and landed beside the fountain. Luella splashed a handful of water and whispered, “It’s okay to be silly.” The fountain remembered. It laughed so hard the taffy turned into flower petals. The kingdom threw a parade, and Luella led it with sticky, happy hands.",
          choices: []
        }
      }
    },
    mystery: {
      name: "Mystery Detective",
      icon: "🕵️‍♀️",
      start: "s1",
      nodes: {
        s1: {
          title: "Chapter 1: The Missing Cupcake",
          text: "A gold cupcake vanished from the school bake table. Only crumbs and one blue sprinkle remained. Detective Luella put on her thinking hat. Her friend Sparky held a notebook. “Two clues,” he said. “A trail of sprinkles to the art room, and a tiny muddy paw print by the door.”",
          choices: [
            { label: "Follow the sprinkle trail 🧁", next: "s2a" },
            { label: "Check the muddy paw print 🐾", next: "s2b" }
          ]
        },
        s2a: {
          title: "Chapter 2: Art Room Clues",
          text: "The art room smelled like glue and oranges. A painting of a cupcake was still wet. Behind the easel sat Mia the class hamster, wearing a paper detective hat. She squeaked and pointed at a vent. Inside the vent, a napkin note said, “I only borrowed it. I got scared.”",
          choices: [
            { label: "Talk kindly to Mia 🐹", next: "s3a" },
            { label: "Search the vent with a flashlight 🔦", next: "s3b" }
          ]
        },
        s2b: {
          title: "Chapter 2: Paw Print Path",
          text: "The paw prints led to the garden. Under the sunflower sat a very sorry puppy from next door. Frosting was on his nose. The gold cupcake wrapper was empty. “I thought it was a tennis ball that smelled amazing,” his eyes seemed to say.",
          choices: [
            { label: "Share a new treat and solve it together 🎾", next: "s3c" },
            { label: "Ask the puppy to show where he ran 🌻", next: "s3d" }
          ]
        },
        s3a: {
          title: "Chapter 3: Hamster Helper",
          text: "Mia led them to a shoebox. The gold cupcake was safe, only a little tilted. She had hidden it from ants. The class cheered. Luella let Mia keep the paper hat. The case was closed, and everyone got a regular cupcake, which tasted just as brave.",
          choices: []
        },
        s3b: {
          title: "Chapter 3: Vent Treasure",
          text: "The flashlight found the cupcake on a clean plate Mia had made from a bottle cap. “I was guarding it,” she squeaked. Luella wrote in the notebook: Mystery solved by teamwork. They put the cupcake back, and Mia became Assistant Detective for the rest of the year.",
          choices: []
        },
        s3c: {
          title: "Chapter 3: A Fair Trade",
          text: "Luella’s neighbor brought a plate of dog biscuits shaped like tennis balls. The puppy sat. The class laughed. There was still one extra cupcake in the fridge, so the bake sale was saved. Luella stamped her notebook: Case closed. Kindness wins.",
          choices: []
        },
        s3d: {
          title: "Chapter 3: Garden Clue",
          text: "The puppy trotted to a bush. Half the cupcake sat on a leaf, uneaten. A line of ants was just arriving. Luella scooped it up, and the cook made a fresh gold one. The puppy got a carrot. Detective Luella learned a rule: follow the crumbs, then share the ending.",
          choices: []
        }
      }
    },
    time: {
      name: "Time Machine",
      icon: "⏳",
      start: "s1",
      nodes: {
        s1: {
          title: "Chapter 1: The Spinning Clock",
          text: "In the attic, Luella found a clock with extra buttons. She pressed the green one. Whoosh! The room turned into a sunny swamp. Friendly dinosaurs the size of school buses blinked at her. A little dino with a backpack waved. “Want to see our city or our river school?”",
          choices: [
            { label: "Visit Dino City 🏙️", next: "s2a" },
            { label: "Go to river school 🌊", next: "s2b" }
          ]
        },
        s2a: {
          title: "Chapter 2: Leaf Towers",
          text: "Dino City had houses made of giant leaves and slides instead of stairs. A triceratops mayor needed help. The town drum was missing, so nobody knew when lunch started. Everyone was getting very, very hungry and a little giggly.",
          choices: [
            { label: "Look in the slide tunnels 🛝", next: "s3a" },
            { label: "Ask the smallest dinos 🦕", next: "s3b" }
          ]
        },
        s2b: {
          title: "Chapter 2: River School",
          text: "At river school, dinos learned to count fish and paint with mud. Today’s lesson was stuck. The number stones had washed away. The teacher, a careful stegosaurus, sighed. “We can’t finish math without our stones.”",
          choices: [
            { label: "Dive for the number stones 🔢", next: "s3c" },
            { label: "Make new stones from clay 🪨", next: "s3d" }
          ]
        },
        s3a: {
          title: "Chapter 3: Drum Found",
          text: "Luella whooshed down the longest slide and bumped the drum. BOOM! Lunch flags flew up. The dinos cheered and served berry pies the size of wagon wheels. The mayor gave Luella a tiny leaf key to the city. The clock glowed. Home smelled like attic dust and adventure.",
          choices: []
        },
        s3b: {
          title: "Chapter 3: Tiny Detectives",
          text: "The smallest dinos had used the drum as a boat in a puddle. They looked proud and a little wet. Luella showed them how to make a leaf boat instead. The drum went back. Lunch was on time. They packed her a to-go berry for the trip home through time.",
          choices: []
        },
        s3c: {
          title: "Chapter 3: River Math",
          text: "Luella and the little dino found the stones under a lily pad. They lined them up: 2, 4, 6, 8. The class clapped. The teacher stamped Luella’s hand with a muddy star. The clock spun, and she landed in the attic, still counting by twos.",
          choices: []
        },
        s3d: {
          title: "Chapter 3: Clay Numbers",
          text: "They rolled new stones and scratched numbers with a stick. The class used them to add piles of pebbles. “You saved math day,” the teacher said. Luella’s pockets were full of clay dust when the clock brought her home. She washed her hands and smiled at the extra button.",
          choices: []
        }
      }
    },
    hero: {
      name: "Super Hero",
      icon: "🦸‍♀️",
      start: "s1",
      nodes: {
        s1: {
          title: "Chapter 1: The Quiet Power",
          text: "Luella’s cape was the color of blueberries. Her secret power was talking to animals, but only when she listened first. A pigeon landed on her shoulder. “The park fountain is clogged with lost toys, and the ducks can’t swim. The mayor squirrel is calling a meeting.”",
          choices: [
            { label: "Go to the squirrel meeting 🐿️", next: "s2a" },
            { label: "Check the fountain first ⛲", next: "s2b" }
          ]
        },
        s2a: {
          title: "Chapter 2: Park Council",
          text: "Squirrels, ducks, and one very serious turtle sat on a bench. The turtle said, “We need a hero who will not shout.” A raccoon wanted all the toys for a collection. The ducks wanted the water clear. Everyone talked at once until Luella raised her hand.",
          choices: [
            { label: "Make a fair toy-sharing plan 🧸", next: "s3a" },
            { label: "Invite the raccoon to help clean 🦝", next: "s3b" }
          ]
        },
        s2b: {
          title: "Chapter 2: Fountain Jam",
          text: "The fountain was packed with rubber ducks, a kite, and a soccer ball. A frog sat on the soccer ball like a king. “I was keeping them safe from the storm,” he said. “Now I can’t get down.” A cat on the fence offered to fish things out, but she looked too excited.",
          choices: [
            { label: "Build a safe ramp for the frog 🐸", next: "s3c" },
            { label: "Ask the cat to pass toys, not pounce 🐱", next: "s3d" }
          ]
        },
        s3a: {
          title: "Chapter 3: Shared Treasure",
          text: "They sorted toys. Lost ones went to the lost-and-found box. Extra rubber ducks became a duck parade. The fountain ran clear. The mayor squirrel gave Luella a tiny acorn medal. She flew home on her bike, cape flapping, animals cheering in three languages.",
          choices: []
        },
        s3b: {
          title: "Chapter 3: Raccoon Crew",
          text: "The raccoon turned out to be great at stacking. Together they cleared the fountain in ten minutes. He kept one shiny button, with permission. The ducks threw a splash party. Luella’s cape got wet, and she did not mind at all.",
          choices: []
        },
        s3c: {
          title: "Chapter 3: Frog Ramp",
          text: "Luella made a ramp from a skateboard and a stick. The frog hopped down and bowed. Toys went back to kids in the park. The fountain sparkled. “Best hero,” the frog said. “You listened.” Luella practiced her quiet power all the way home.",
          choices: []
        },
        s3d: {
          title: "Chapter 3: Gentle Paws",
          text: "The cat passed each toy like a librarian. She only pounced on the kite string once. The fountain whooshed back to life. Kids clapped. The cat got a chin scratch, which is a superhero high-five in cat. Luella’s cape dried in the sun.",
          choices: []
        }
      }
    }
  },
  scrambleWords: [
    { word: "SUN", hint: "It shines in the sky in the daytime ☀️" },
    { word: "FROG", hint: "A green jumper that likes ponds 🐸" },
    { word: "CAKE", hint: "A sweet treat for a birthday 🎂" },
    { word: "STAR", hint: "A twinkly light in the night sky ⭐" },
    { word: "HAPPY", hint: "The feeling when you smile a lot 😊" },
    { word: "PIZZA", hint: "A round dinner with cheese on top 🍕" },
    { word: "TIGER", hint: "A big cat with orange and black stripes 🐯" },
    { word: "PLANT", hint: "It grows in dirt and needs water 🌱" },
    { word: "SCHOOL", hint: "The place you go to learn 🏫" },
    { word: "FRIEND", hint: "Someone kind you like to play with 💛" },
    { word: "PURPLE", hint: "A color mixed from red and blue 💜" },
    { word: "CASTLE", hint: "A big stone home for kings and queens 🏰" },
    { word: "ANIMAL", hint: "A living creature like a dog or bird 🐾" },
    { word: "GARDEN", hint: "A yard with flowers and veggies 🌷" },
    { word: "RAINBOW", hint: "Colors in an arc after rain 🌈" }
  ],
  guessWords: ["SUN", "MAP", "BED", "CAT", "FROG", "CAKE", "STAR", "BOOK", "FISH", "TREE", "MOON", "SHIP"],
  rhymes: [
    { prompt: "Which word rhymes with CAT?", options: ["HAT", "CUP", "DOG", "PEN"], answer: "HAT" },
    { prompt: "Which word rhymes with CAKE?", options: ["LAKE", "BOOK", "FISH", "TREE"], answer: "LAKE" },
    { prompt: "Which word rhymes with STAR?", options: ["CAR", "SUN", "MAP", "BED"], answer: "CAR" },
    { prompt: "Which word rhymes with FROG?", options: ["LOG", "CAT", "BIRD", "SHOE"], answer: "LOG" },
    { prompt: "Which word rhymes with MOON?", options: ["SPOON", "FISH", "HAND", "DRUM"], answer: "SPOON" },
    { prompt: "Which word rhymes with BLUE?", options: ["SHOE", "GREEN", "BALL", "NEST"], answer: "SHOE" },
    { prompt: "Which word rhymes with LIGHT?", options: ["KITE", "DARK", "RAIN", "SOUP"], answer: "KITE" },
    { prompt: "Which word rhymes with TRAIN?", options: ["RAIN", "TRUCK", "BIKE", "BOAT"], answer: "RAIN" },
    { prompt: "Which word rhymes with KING?", options: ["RING", "QUEEN", "CROWN", "CASTLE"], answer: "RING" },
    { prompt: "Which word rhymes with MOUSE?", options: ["HOUSE", "CHEESE", "CAT", "HOLE"], answer: "HOUSE" }
  ],
  geo: [
    { icon: "🌎", question: "Which one is a continent, a huge piece of land?", options: ["Africa", "Pacific", "Amazon", "Sahara"], answer: "Africa", fact: "Africa is one of Earth’s 7 continents!" },
    { icon: "🌊", question: "What is the biggest ocean on Earth?", options: ["Pacific Ocean", "Pond", "River Nile", "Lake"], answer: "Pacific Ocean", fact: "The Pacific Ocean is bigger than all the land put together!" },
    { icon: "🇺🇸", question: "Which country has this flag with stars and stripes?", options: ["United States", "Canada", "Mexico", "Brazil"], answer: "United States", fact: "The 50 stars stand for the 50 states." },
    { icon: "🇨🇦", question: "Which country is known for maple syrup and this red leaf flag?", options: ["Canada", "France", "Japan", "Italy"], answer: "Canada", fact: "Canada is the United States’ neighbor to the north." },
    { icon: "🇫🇷", question: "Which country is famous for the Eiffel Tower?", options: ["France", "Spain", "Germany", "Egypt"], answer: "France", fact: "The Eiffel Tower is in the city of Paris." },
    { icon: "🦁", question: "Where do wild lions mostly live?", options: ["Africa", "Antarctica", "The ocean", "The moon"], answer: "Africa", fact: "Lions live in family groups called prides." },
    { icon: "🐧", question: "Which place is icy and home to penguins?", options: ["Antarctica", "Sahara Desert", "Amazon", "Hawaii"], answer: "Antarctica", fact: "Antarctica is the coldest continent on Earth." },
    { icon: "🌧️", question: "What do we call water that falls from clouds?", options: ["Rain", "Wind", "Sunshine", "Dust"], answer: "Rain", fact: "Rain is part of the water cycle." },
    { icon: "🪐", question: "Which planet is famous for its bright rings?", options: ["Saturn", "Earth", "Mars", "Mercury"], answer: "Saturn", fact: "Saturn’s rings are made of ice and rock." },
    { icon: "🌵", question: "A desert is a place that is mostly…", options: ["Very dry", "Covered in ice", "Under the sea", "Made of candy"], answer: "Very dry", fact: "Some deserts are hot and some are cold, but all are dry." },
    { icon: "🌳", question: "What do most green plants need to make food?", options: ["Sunlight", "Cookies", "Rocks only", "Music"], answer: "Sunlight", fact: "Plants use sunlight, water, and air to make their own food." },
    { icon: "🗺️", question: "How many continents are on Earth?", options: ["7", "3", "12", "100"], answer: "7", fact: "The seven continents are Africa, Antarctica, Asia, Australia, Europe, North America, and South America." }
  ],
  shares: [
    { question: "What is half of 8?", options: ["4", "2", "6", "8"], answer: "4" },
    { question: "What is half of 10?", options: ["5", "2", "8", "10"], answer: "5" },
    { question: "What is 1/4 of 8?", options: ["2", "4", "6", "8"], answer: "2" },
    { question: "Which fraction means 1 out of 2 equal parts?", options: ["1/2", "1/4", "2/2", "3/4"], answer: "1/2" },
    { question: "A pizza is cut into 4 equal slices. You eat 1 slice. What did you eat?", options: ["1/4", "1/2", "3/4", "4/4"], answer: "1/4" },
    { question: "Which shows two halves?", options: ["2/2", "1/4", "1/3", "3/4"], answer: "2/2" },
    { question: "What is half of 12?", options: ["6", "3", "4", "10"], answer: "6" },
    { question: "You share 6 cookies with 2 kids equally. Each kid gets…", options: ["3", "2", "6", "1"], answer: "3" }
  ],
  storyMath: [
    { question: "Luella has 8 stickers. She gets 5 more. How many now?", answer: 13 },
    { question: "There are 12 birds. 4 fly away. How many are left?", answer: 8 },
    { question: "A box holds 5 crayons. How many crayons in 3 boxes?", answer: 15 },
    { question: "Pip has 15 gems. He gives Luella 6. How many does Pip have now?", answer: 9 },
    { question: "A pack has 10 cards. Luella buys 2 packs. How many cards?", answer: 20 },
    { question: "9 kids are in line. 3 more join. How many kids?", answer: 12 },
    { question: "A tray has 16 cookies. They eat 7. How many left?", answer: 9 },
    { question: "Luella counts by 5s: 5, 10, 15, __. What is next?", answer: 20 }
  ]
};
