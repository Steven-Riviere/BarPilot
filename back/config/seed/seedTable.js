import Table from "../../models/table.js";
import Bar from "../../models/bar.js";

const seedTable = async () => {
  try {
    const bars = await Bar.findAll();

    if (!bars.length) {
      throw new Error("Aucun bar trouvé. Lance seedBar avant.");
    }

    let created = 0;

    for (const bar of bars) {
      for (let number = 1; number <= 5; number++) {
        const existingTable = await Table.findOne({
          where: { 
            number, 
            barId: bar.id }
        });

        if (!existingTable) {
          await Table.create({ 
            number, 
            barId: bar.id,
            active: true 
          });

          created++;
        }
      }
    }

    console.log(`Tables seeded (${created} création(s))`);
  } catch (error) {
    console.error("Error seeding tables:", error);
    throw error;
  }
};

export default seedTable;