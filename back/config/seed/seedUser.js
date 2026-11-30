import User from "../../models/user.js";
import Bar from "../../models/bar.js";
import bcrypt from "bcrypt";

const firstNames = [
  "Lucas", "Emma", "Hugo", "Lina", "Noah", "Chloé",
  "Nathan", "Inès", "Louis", "Manon", "Adam", "Sarah",
  "Tom", "Léa", "Yanis", "Julie"
];

const lastNames = [
  "Martin", "Bernard", "Dubois", "Thomas", "Robert",
  "Richard", "Petit", "Durand", "Moreau", "Simon"
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateName() {
  return `${randomFrom(firstNames)} ${randomFrom(lastNames)}`;
}

function generateSlug(value) {
  return value
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");
}


const seedUser = async () => {
  try {

    const bars = await Bar.findAll({
      where: {
        type: "BAR"
      }
    });
    
    if (!bars.length) throw new Error("Aucun bar trouvé");

    const users = [
      {
        name: "Steven",
        email: "admin@example.com",
        password: "adminPassword123",
        role: "ADMIN",
        barId: null
      },
      {
        name: "Benjamin",
        email: "gerant@example.com",
        password: "gerantPassword123",
        role: "GERANT",
        barId: null
      },
      {
        name: "Sophie",
        email: "rh@example.com",
        password: "rhPassword123",
        role: "RH",
        barId: null
      }
    ];

  // Equipes
  for (const bar of bars) {
      const slug = generateSlug(bar.name);

      users.push({
        name: generateName(),
        email: `barman-${slug}@example.com`,
        password: "password123",
        role: "BARMAN",
        barId: bar.id
      });

      const nbServeurs = 2 + Math.floor(Math.random() * 2);

      for (let i = 0; i < nbServeurs; i++) {
        users.push({
          name: generateName(),
          email: `serveur-${i + 1}-${slug}@example.com`,
          password: "password123",
          role: "SERVEUR",
          barId: bar.id
        });
      }
    }

    let created = 0;

    for (const userData of users) {
      const existingUser = await User.findOne({
        where: { email: userData.email }
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);

        await User.create({
          ...userData,
          password: hashedPassword,
          active: true
        });

        created++;
      }
    }

    console.info(`Users seeded (${created} création(s), existants conservés)`);
  } catch (error) {
    console.error("Seed user failed:", error);
    throw error;
  }
};

export default seedUser;