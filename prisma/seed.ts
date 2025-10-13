// prisma/seed.ts (CommonJS)
const { PrismaClient } = require("@prisma/client");
const { createEmptyCard } = require("ts-fsrs");

const prisma = new PrismaClient();

async function main() {
  const ownerId = "uHbsddaXkF0KdB27zlRme6n8o4czvs6u";
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner) {
    console.warn(
      "Owner user not found. Please create the user first or adjust this script to include user creation."
    );
    return;
  }

  // Fixed timestamp for initial progress
  const timestamp = new Date("2025-07-24T12:32:05.542Z");

  // -----------------------------
  // IDEMPOTENT CLEANUP
  // Delete in dependency order to avoid constraint issues
  // -----------------------------
  await prisma.$transaction([
    prisma.cardProgress.deleteMany({
      where: {
        OR: [{ userId: ownerId }, { card: { deck: { ownerId } } }],
      },
    }),
    prisma.review.deleteMany({
      where: {
        OR: [{ userId: ownerId }, { card: { deck: { ownerId } } }],
      },
    }),
    prisma.flashcard.deleteMany({
      where: { deck: { ownerId } },
    }),
    prisma.deck.deleteMany({
      where: { ownerId },
    }),
    // Old data may have topics; remove them, but we won't create new ones.
    prisma.topic.deleteMany({
      where: { ownerId },
    }),
  ]);

  // -----------------------------
  // CREATE DECKS (no topics)
  // -----------------------------
  const decks = {
    ww2: await prisma.deck.create({
      data: {
        title: "World War II History",
        description: "Key events, battles, leaders, and turning points of WWII.",
        isPublic: true,
        ownerId,
      },
    }),
    ww1: await prisma.deck.create({
      data: {
        title: "World War I History",
        description: "Origins, fronts, and outcomes of the Great War.",
        isPublic: true,
        ownerId,
      },
    }),
    greece: await prisma.deck.create({
      data: {
        title: "Ancient Greece History",
        description: "Polis, wars, culture, and philosophy of Ancient Greece.",
        isPublic: true,
        ownerId,
      },
    }),
    rome: await prisma.deck.create({
      data: {
        title: "Ancient Rome History",
        description: "Republic to Empire: institutions, wars, and society.",
        isPublic: true,
        ownerId,
      },
    }),
    physics: await prisma.deck.create({
      data: {
        title: "Fundamental Laws of Physics",
        description: "Core principles, symmetries, and conservation laws.",
        isPublic: true,
        ownerId,
      },
    }),
    spanish: await prisma.deck.create({
      data: {
        title: "Spanish Language Essentials",
        description: "Core verbs, grammar, and everyday phrases.",
        isPublic: true,
        ownerId,
      },
    }),
    coldWar: await prisma.deck.create({
      data: {
        title: "Cold War History",
        description: "Rivalry, crises, doctrines, and détente (1945–1991).",
        isPublic: true,
        ownerId,
      },
    }),
    egypt: await prisma.deck.create({
      data: {
        title: "Ancient Egypt History",
        description: "Pharaohs, kingdoms, monuments, and administration.",
        isPublic: true,
        ownerId,
      },
    }),
    renaissance: await prisma.deck.create({
      data: {
        title: "Renaissance & Age of Exploration",
        description: "Humanism, art, science, and global voyages (1400–1600).",
        isPublic: true,
        ownerId,
      },
    }),
    enlightenment: await prisma.deck.create({
      data: {
        title: "Enlightenment & Revolutions",
        description: "Ideas and upheavals, 1700–1850.",
        isPublic: true,
        ownerId,
      },
    }),
  };

  // -----------------------------
  // CREATE CARDS (≥10 per deck)
  // -----------------------------
  await prisma.flashcard.createMany({
    data: [
      // --- World War II History ---
      { front: "In which year did World War II begin in Europe?", back: "1939 (Germany invades Poland, 1 September)", ownerId, deckId: decks.ww2.id },
      { front: "What was the codename for Germany’s invasion of the Soviet Union in 1941?", back: "Operation Barbarossa", ownerId, deckId: decks.ww2.id },
      { front: "Name the 1942–43 battle often called the turning point on the Eastern Front.", back: "The Battle of Stalingrad", ownerId, deckId: decks.ww2.id },
      { front: "Which 1940 air campaign prevented a German invasion of Britain?", back: "The Battle of Britain", ownerId, deckId: decks.ww2.id },
      { front: "What was the Allied invasion of Normandy on 6 June 1944 called?", back: "D-Day (Operation Overlord)", ownerId, deckId: decks.ww2.id },
      { front: "Who were the principal Axis powers?", back: "Germany, Italy, and Japan", ownerId, deckId: decks.ww2.id },
      { front: "Which agreement (1938) ceded the Sudetenland to Germany?", back: "The Munich Agreement", ownerId, deckId: decks.ww2.id },
      { front: "Name the US strategy of capturing key islands across the Pacific.", back: "Island hopping", ownerId, deckId: decks.ww2.id },
      { front: "Which conference (Feb 1945) set postwar plans for Europe among the Big Three?", back: "The Yalta Conference", ownerId, deckId: decks.ww2.id },
      { front: "What was the German counteroffensive in the Ardennes in Dec 1944 called?", back: "The Battle of the Bulge", ownerId, deckId: decks.ww2.id },
      { front: "Which pact between Germany and the USSR was signed days before the war?", back: "Molotov–Ribbentrop Pact (Non-Aggression, Aug 1939)", ownerId, deckId: decks.ww2.id },

      // --- World War I History ---
      { front: "What event sparked World War I in 1914?", back: "Assassination of Archduke Franz Ferdinand (28 June 1914)", ownerId, deckId: decks.ww1.id },
      { front: "Name the two major alliance blocs at the start of WWI.", back: "Triple Entente vs. Triple Alliance", ownerId, deckId: decks.ww1.id },
      { front: "Which battle in 1916 became a symbol of attrition on the Western Front?", back: "The Battle of the Somme", ownerId, deckId: decks.ww1.id },
      { front: "Which ship’s sinking in 1915 inflamed opinion against Germany?", back: "RMS Lusitania", ownerId, deckId: decks.ww1.id },
      { front: "What message pushed the US toward war in 1917 when revealed?", back: "The Zimmermann Telegram", ownerId, deckId: decks.ww1.id },
      { front: "What Russian events in 1917 led to withdrawal from the war?", back: "The Russian Revolutions and the Treaty of Brest-Litovsk (1918)", ownerId, deckId: decks.ww1.id },
      { front: "What was the Schlieffen Plan’s strategic idea?", back: "Quick defeat of France via Belgium, then turn to Russia", ownerId, deckId: decks.ww1.id },
      { front: "Which 1918 offensive ended the stalemate, leading to Armistice?", back: "The Hundred Days Offensive", ownerId, deckId: decks.ww1.id },
      { front: "When did the Armistice take effect?", back: "11 November 1918, 11:00 a.m.", ownerId, deckId: decks.ww1.id },
      { front: "Which treaty formally ended war with Germany in 1919?", back: "The Treaty of Versailles", ownerId, deckId: decks.ww1.id },

      // --- Ancient Greece History ---
      { front: "What is the term for a Greek city-state?", back: "Polis", ownerId, deckId: decks.greece.id },
      { front: "Name the alliance led by Athens after the Persian Wars.", back: "The Delian League", ownerId, deckId: decks.greece.id },
      { front: "Which wars (5th c. BCE) pitted Athens against Sparta?", back: "The Peloponnesian Wars", ownerId, deckId: decks.greece.id },
      { front: "Who wrote the epics the Iliad and the Odyssey?", back: "Homer", ownerId, deckId: decks.greece.id },
      { front: "Which philosopher taught Alexander the Great?", back: "Aristotle", ownerId, deckId: decks.greece.id },
      { front: "What 490 BCE battle saw Athens defeat Persia?", back: "Marathon", ownerId, deckId: decks.greece.id },
      { front: "What is the term for rule by the few elite in Greek politics?", back: "Oligarchy", ownerId, deckId: decks.greece.id },
      { front: "Which 480 BCE naval battle helped save Greece?", back: "Salamis", ownerId, deckId: decks.greece.id },
      { front: "Name the Macedonian king who created a vast Hellenistic empire.", back: "Alexander the Great", ownerId, deckId: decks.greece.id },
      { front: "What city was renowned for its oracle at Delphi?", back: "Delphi (Oracle of Apollo)", ownerId, deckId: decks.greece.id },

      // --- Ancient Rome History ---
      { front: "What governing body dominated Rome during the Republic?", back: "The Senate", ownerId, deckId: decks.rome.id },
      { front: "Who crossed the Rubicon in 49 BCE, igniting civil war?", back: "Julius Caesar", ownerId, deckId: decks.rome.id },
      { front: "What title did Octavian take as Rome’s first emperor?", back: "Augustus", ownerId, deckId: decks.rome.id },
      { front: "Which long peace characterized the early Empire?", back: "Pax Romana", ownerId, deckId: decks.rome.id },
      { front: "Name Rome’s law code influential to later legal systems.", back: "The Twelve Tables (and later Justinian’s Corpus Juris Civilis)", ownerId, deckId: decks.rome.id },
      { front: "What massive amphitheater is in Rome?", back: "The Colosseum (Flavian Amphitheatre)", ownerId, deckId: decks.rome.id },
      { front: "Which Carthaginian general crossed the Alps to attack Rome?", back: "Hannibal Barca", ownerId, deckId: decks.rome.id },
      { front: "What was the Roman road network primarily built for?", back: "Military movement, administration, and trade", ownerId, deckId: decks.rome.id },
      { front: "Which 313 CE edict legalized Christianity in the Empire?", back: "Edict of Milan (Constantine and Licinius)", ownerId, deckId: decks.rome.id },
      { front: "When did the Western Roman Empire traditionally fall?", back: "476 CE (deposition of Romulus Augustulus)", ownerId, deckId: decks.rome.id },

      // --- Fundamental Laws of Physics ---
      { front: "State Newton’s First Law of Motion.", back: "An object maintains its state of motion unless acted on by a net external force (inertia).", ownerId, deckId: decks.physics.id },
      { front: "State Newton’s Second Law of Motion.", back: "F = m·a: acceleration is proportional to net force and inversely to mass.", ownerId, deckId: decks.physics.id },
      { front: "State Newton’s Third Law of Motion.", back: "For every action there is an equal and opposite reaction.", ownerId, deckId: decks.physics.id },
      { front: "What is the law of conservation of energy?", back: "Total energy of an isolated system remains constant.", ownerId, deckId: decks.physics.id },
      { front: "What is the law of conservation of momentum?", back: "Total momentum of an isolated system is constant.", ownerId, deckId: decks.physics.id },
      { front: "State Coulomb’s law qualitatively.", back: "Electrostatic force between charges is proportional to product of charges and inversely to square of distance.", ownerId, deckId: decks.physics.id },
      { front: "What does Gauss’s law relate?", back: "Electric flux through a closed surface equals enclosed charge/ε₀.", ownerId, deckId: decks.physics.id },
      { front: "State Faraday’s law of induction.", back: "A changing magnetic flux induces an EMF (electric field).", ownerId, deckId: decks.physics.id },
      { front: "What is the work-energy theorem?", back: "Net work on an object equals its change in kinetic energy.", ownerId, deckId: decks.physics.id },
      { front: "State the first law of thermodynamics.", back: "ΔU = Q − W (energy conservation for thermodynamic systems).", ownerId, deckId: decks.physics.id },
      { front: "What symmetry underlies momentum conservation?", back: "Spatial translation invariance (Noether’s theorem).", ownerId, deckId: decks.physics.id },

      // --- Spanish Language Essentials ---
      { front: "Conjugate ‘ser’ in present (yo, tú, él/ella, nosotros, vosotros, ellos).", back: "soy, eres, es, somos, sois, son", ownerId, deckId: decks.spanish.id },
      { front: "Conjugate ‘estar’ in present (yo…ellos).", back: "estoy, estás, está, estamos, estáis, están", ownerId, deckId: decks.spanish.id },
      { front: "Give the meaning of ‘ir’ and its 1st person singular present.", back: "to go; voy", ownerId, deckId: decks.spanish.id },
      { front: "What’s the difference between ‘ser’ and ‘estar’?", back: "Ser = essence/permanent; estar = states/conditions/location.", ownerId, deckId: decks.spanish.id },
      { front: "Direct object pronouns (me, you, him/her/it, us, you-pl, them).", back: "me, te, lo/la, nos, os, los/las", ownerId, deckId: decks.spanish.id },
      { front: "Form the simple future of ‘hablar’ (yo, tú, él, nosotros, vosotros, ellos).", back: "hablaré, hablarás, hablará, hablaremos, hablaréis, hablarán", ownerId, deckId: decks.spanish.id },
      { front: "Give 5 common irregular preterite stems (tener, estar, poder, poner, saber) + ‘yo’.", back: "tuve, estuve, pude, puse, supe", ownerId, deckId: decks.spanish.id },
      { front: "Two uses of the subjunctive (present).", back: "Wishes/doubt/impersonal expressions; after ‘que’ with change of subject.", ownerId, deckId: decks.spanish.id },
      { front: "Conjugate ‘hacer’ (present).", back: "hago, haces, hace, hacemos, hacéis, hacen", ownerId, deckId: decks.spanish.id },
      { front: "Translate: “I have been studying for two hours.” (desde hace).", back: "Estudio desde hace dos horas.", ownerId, deckId: decks.spanish.id },
      { front: "Give the imperative ‘tú’ for: decir, salir, venir, poner.", back: "di, sal, ven, pon", ownerId, deckId: decks.spanish.id },

      // --- Cold War History ---
      { front: "Define the Cold War.", back: "Post-WWII geopolitical rivalry between the US and USSR (c. 1947–1991).", ownerId, deckId: decks.coldWar.id },
      { front: "What policy aimed to contain Soviet expansion?", back: "Containment (Truman Doctrine, 1947).", ownerId, deckId: decks.coldWar.id },
      { front: "What plan provided economic aid to rebuild Europe?", back: "Marshall Plan (European Recovery Program).", ownerId, deckId: decks.coldWar.id },
      { front: "What crisis (1948–49) led to the Berlin Airlift?", back: "The Berlin Blockade.", ownerId, deckId: decks.coldWar.id },
      { front: "Name the 1962 confrontation over missiles near US shores.", back: "The Cuban Missile Crisis.", ownerId, deckId: decks.coldWar.id },
      { front: "What is détente?", back: "A relaxation of tensions (notably 1970s).", ownerId, deckId: decks.coldWar.id },
      { front: "What alliance formed in 1949 among Western powers?", back: "NATO.", ownerId, deckId: decks.coldWar.id },
      { front: "Name the Eastern bloc counterpart to NATO (1955).", back: "The Warsaw Pact.", ownerId, deckId: decks.coldWar.id },
      { front: "Which 1989 event symbolized the Cold War’s end?", back: "Fall of the Berlin Wall.", ownerId, deckId: decks.coldWar.id },
      { front: "What reforms did Gorbachev promote in the 1980s?", back: "Perestroika (restructuring) and Glasnost (openness).", ownerId, deckId: decks.coldWar.id },

      // --- Ancient Egypt History ---
      { front: "What is the Nile’s importance to Ancient Egypt?", back: "Annual floods enabled agriculture and centralized state.", ownerId, deckId: decks.egypt.id },
      { front: "Name the three main periods of Ancient Egypt.", back: "Old Kingdom, Middle Kingdom, New Kingdom.", ownerId, deckId: decks.egypt.id },
      { front: "Which monument complex stands on the Giza Plateau?", back: "Pyramids of Giza and the Great Sphinx.", ownerId, deckId: decks.egypt.id },
      { front: "Who was the boy king whose intact tomb was found in 1922?", back: "Tutankhamun.", ownerId, deckId: decks.egypt.id },
      { front: "What writing system used picture signs?", back: "Hieroglyphics.", ownerId, deckId: decks.egypt.id },
      { front: "What stone was key to deciphering hieroglyphics?", back: "The Rosetta Stone.", ownerId, deckId: decks.egypt.id },
      { front: "What title did Egyptian rulers hold?", back: "Pharaoh.", ownerId, deckId: decks.egypt.id },
      { front: "Name the queen who led trade expeditions to Punt.", back: "Hatshepsut.", ownerId, deckId: decks.egypt.id },
      { front: "Which pharaoh expanded Egypt’s empire in the New Kingdom?", back: "Ramesses II.", ownerId, deckId: decks.egypt.id },
      { front: "What was the purpose of monumental temples like Karnak?", back: "Religious worship, royal propaganda, and state rituals.", ownerId, deckId: decks.egypt.id },

      // --- Renaissance & Age of Exploration ---
      { front: "Define ‘humanism’ in the Renaissance context.", back: "A focus on classical learning and human potential/agency.", ownerId, deckId: decks.renaissance.id },
      { front: "Name two Italian city-states central to early Renaissance art.", back: "Florence and Venice.", ownerId, deckId: decks.renaissance.id },
      { front: "Who painted the ceiling of the Sistine Chapel?", back: "Michelangelo.", ownerId, deckId: decks.renaissance.id },
      { front: "Which invention around 1450 revolutionized information spread in Europe?", back: "The movable-type printing press (Gutenberg).", ownerId, deckId: decks.renaissance.id },
      { front: "Who completed the first circumnavigation (1519–22, expedition)?", back: "Magellan’s expedition (completed by Elcano).", ownerId, deckId: decks.renaissance.id },
      { front: "Which Portuguese navigator reached India by sea in 1498?", back: "Vasco da Gama.", ownerId, deckId: decks.renaissance.id },
      { front: "What treaty (1494) divided new lands between Spain and Portugal?", back: "Treaty of Tordesillas.", ownerId, deckId: decks.renaissance.id },
      { front: "Name a hallmark of Renaissance art perspective.", back: "Linear perspective (vanishing point).", ownerId, deckId: decks.renaissance.id },
      { front: "Which work by Machiavelli discusses power and rulership?", back: "The Prince.", ownerId, deckId: decks.renaissance.id },
      { front: "What was a major motive for Atlantic exploration?", back: "New trade routes and access to spices/goods.", ownerId, deckId: decks.renaissance.id },

      // --- Enlightenment & Revolutions ---
      { front: "What did the Enlightenment emphasize?", back: "Reason, individual rights, empiricism, and skepticism of absolute authority.", ownerId, deckId: decks.enlightenment.id },
      { front: "Who proposed separation of powers?", back: "Montesquieu.", ownerId, deckId: decks.enlightenment.id },
      { front: "What 1776 document articulated natural rights and grievances?", back: "The US Declaration of Independence.", ownerId, deckId: decks.enlightenment.id },
      { front: "Name two major French Revolution phases.", back: "Constitutional Monarchy; Reign of Terror; Directory; Consulate (any two).", ownerId, deckId: decks.enlightenment.id },
      { front: "Who argued for the social contract and general will?", back: "Jean-Jacques Rousseau.", ownerId, deckId: decks.enlightenment.id },
      { front: "What 1689 English act limited monarchical power?", back: "The English Bill of Rights.", ownerId, deckId: decks.enlightenment.id },
      { front: "Which revolution (1804) created the first Black republic?", back: "The Haitian Revolution.", ownerId, deckId: decks.enlightenment.id },
      { front: "What economic doctrine did Adam Smith critique/define?", back: "Mercantilism/laid foundations of classical economics (Wealth of Nations, 1776).", ownerId, deckId: decks.enlightenment.id },
      { front: "Name an Enlightenment salonnière who hosted debates.", back: "Madame Geoffrin (example).", ownerId, deckId: decks.enlightenment.id },
      { front: "What Congress (1814–15) reshaped Europe after Napoleon?", back: "The Congress of Vienna.", ownerId, deckId: decks.enlightenment.id },
    ],
  });

  // -----------------------------
  // SEED PER-USER PROGRESS
  // -----------------------------
  const initial = createEmptyCard(timestamp);
  const fsrsStateObj = JSON.parse(JSON.stringify(initial)); // serialize-safe

  const allCards = await prisma.flashcard.findMany({
    where: { deck: { ownerId, deletedAt: null }, deletedAt: null },
    select: { id: true },
  });

  for (const { id: cardId } of allCards) {
    await prisma.cardProgress.upsert({
      where: { userId_cardId: { userId: ownerId, cardId } },
      update: { fsrsState: fsrsStateObj, nextDue: initial.due },
      create: {
        userId: ownerId,
        cardId,
        fsrsState: fsrsStateObj,
        nextDue: initial.due,
      },
    });
  }

  console.log("Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    prisma.$disconnect();
  });
