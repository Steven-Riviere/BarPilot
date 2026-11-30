import sequelize from "../../config/database.js";
import StockMovement from "../../models/stockMovement.js";
import Bar from "../../models/bar.js";
import Biere from "../../models/biere.js";
import { applyMovement } from "../../services/stockMovementService.js";

const seedStockMovement = async () => {
  const transaction = await sequelize.transaction();

  try {
    // =========================
    // ÉVITER LES DOUBLONS
    // =========================

    const existingMovements = await StockMovement.count({
      transaction
    });

    if (existingMovements > 0) {
      console.log("Mouvements déjà présents : seed ignoré.");
      await transaction.rollback();
      return;
    }

    const warehouse = await Bar.findOne({
      where: { type: "WAREHOUSE" },
      transaction
    });

    const bars = await Bar.findAll({
      where: { type: "BAR" },
      transaction
    });

    const bieres = await Biere.findAll({
      transaction
    });

    if (!warehouse || !bars.length || !bieres.length) {
      throw new Error("Entrepôt, bars ou bières introuvables.");
    }

    let createdMovements = 0;

    // =========================
    // 1. RÉCEPTION FOURNISSEUR
    // =========================

    for (const biere of bieres) {
      await applyMovement({
        type: "IN",
        quantity: 400,
        biereId: biere.id,
        toBarId: warehouse.id,
        reason: "RESTOCK",
        sourceType: "SUPPLIER"
      }, transaction);

      createdMovements++;
    }

    // =========================
    // 2. ENTREPÔT -> BARS
    // =========================

    for (const biere of bieres) {
      for (const bar of bars) {
        await applyMovement({
          type: "TRANSFER",
          quantity: 30,
          biereId: biere.id,
          fromBarId: warehouse.id,
          toBarId: bar.id,
          reason: "TRANSFER",
          sourceType: "WAREHOUSE"
        }, transaction);

        createdMovements++;
      }
    }

    // =========================
    // 3. TRANSFERTS ENTRE BARS
    // =========================

    if (bars.length >= 2 && bieres.length >= 2) {
      await applyMovement({
        type: "TRANSFER",
        quantity: 5,
        biereId: bieres[0].id,
        fromBarId: bars[0].id,
        toBarId: bars[1].id,
        reason: "TRANSFER",
        sourceType: "BAR_TRANSFER"
      }, transaction);

      createdMovements++;

      await applyMovement({
        type: "TRANSFER",
        quantity: 4,
        biereId: bieres[1].id,
        fromBarId: bars[1].id,
        toBarId: bars[0].id,
        reason: "TRANSFER",
        sourceType: "BAR_TRANSFER"
      }, transaction);

      createdMovements++;
    }

    await transaction.commit();

    console.log(
      `Stock movements seeded (${createdMovements} mouvements créés).`
    );

  } catch (error) {
    await transaction.rollback();
    console.error("Seed stock movements failed:", error);
    throw error;
  }
};

export default seedStockMovement;