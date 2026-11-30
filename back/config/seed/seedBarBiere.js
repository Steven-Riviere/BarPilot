import BarBiere from "../../models/barBiere.js";
import Bar from "../../models/bar.js";
import Biere from "../../models/biere.js";

const seedBarBiere = async () => {
  try {
    const bars = await Bar.findAll();
    const bieres = await Biere.findAll();

    if (!bars.length || !bieres.length) {
      throw new Error("Bars ou bières introuvables");
    }

    let created = 0;

    for (const bar of bars) {
      for (const biere of bieres) {
        const existingStock = await BarBiere.findOne({
          where: {
            barId: bar.id,
            biereId: biere.id
          }
        });

        if (!existingStock) {
          const isWarehouse = bar.type === "WAREHOUSE";

          await BarBiere.create({
            barId: bar.id,
            biereId: biere.id,
            price: isWarehouse ? 0 : 5,
            stock: 0,
            active: true,
            last_restock_at: null
          });

          created++;
        }
      }
    }

    console.log(`Stocks initialisés (${created} création(s))`);
  } catch (error) {
    console.error("Error seeding BarBiere:", error);
    throw error;
  }
};

export default seedBarBiere;