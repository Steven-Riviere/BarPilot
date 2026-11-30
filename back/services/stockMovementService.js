import sequelize from "../config/database.js";
import StockMovement from "../models/stockMovement.js";
import BarBiere from "../models/barBiere.js";

export async function applyMovement(data, externalTransaction = null) {
  const {
    type,
    quantity,
    biereId,
    fromBarId,
    toBarId,
    userId,
    reason,
    sourceType,
    sourceId,
    createdAt,
    updatedAt
  } = data;

  // =========================
  // VALIDATION
  // =========================

  if (!["IN", "OUT", "TRANSFER"].includes(type)) {
    throw new Error("Type de mouvement invalide");
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("La quantité doit être un entier positif");
  }

  if (!biereId) {
    throw new Error("Bière obligatoire");
  }

  if (type === "IN" && (!toBarId || fromBarId)) {
    throw new Error("Une entrée nécessite uniquement un bar destinataire");
  }

  if (type === "OUT" && (!fromBarId || toBarId)) {
    throw new Error("Une sortie nécessite uniquement un bar source");
  }

  if (type === "TRANSFER") {
    if (!fromBarId || !toBarId) {
      throw new Error("Un transfert nécessite une source et une destination");
    }

    if (Number(fromBarId) === Number(toBarId)) {
      throw new Error("Le bar source et le bar destinataire doivent être différents");
    }
  }

  const transaction = externalTransaction || await sequelize.transaction();
  const ownsTransaction = !externalTransaction;

  try {
    let sourceStock = null;

    // =========================
    // CHECK SOURCE STOCK
    // =========================

    if (type === "OUT" || type === "TRANSFER") {
      sourceStock = await BarBiere.findOne({
        where: {
          barId: fromBarId,
          biereId
        },
        transaction
      });

      if (!sourceStock) {
        throw new Error("Stock source introuvable");
      }

      if (sourceStock.stock < quantity) {
        throw new Error("Stock insuffisant");
      }
    }

    // =========================
    // CREATE MOVEMENT
    // =========================

    const movement = await StockMovement.create({
      type,
      quantity,
      biereId,
      fromBarId: fromBarId || null,
      toBarId: toBarId || null,
      userId: userId || null,
      reason,
      sourceType: sourceType || null,
      sourceId: sourceId || null,
      createdAt: createdAt || new Date(),
      updatedAt: updatedAt || new Date()
    }, { transaction });

    // =========================
    // OUT / TRANSFER : REMOVE STOCK
    // =========================

    if (type === "OUT" || type === "TRANSFER") {
      await sourceStock.decrement("stock", {
        by: quantity,
        transaction
      });
    }

    // =========================
    // IN / TRANSFER : ADD STOCK
    // =========================

    if (type === "IN" || type === "TRANSFER") {
      const destinationStock = await BarBiere.findOne({
        where: {
          barId: toBarId,
          biereId
        },
        transaction
      });

      if (!destinationStock) {
        await BarBiere.create({
          barId: toBarId,
          biereId,
          stock: quantity,
          price: 0,
          active: true,
          last_restock_at: new Date()
        }, { transaction });
      } else {
        await destinationStock.increment("stock", {
          by: quantity,
          transaction
        });

        await destinationStock.update({
          last_restock_at: new Date()
        }, { transaction });
      }
    }

    if(ownsTransaction) {
        await transaction.commit();
    }
    return movement;

  } catch (error) {
    if(ownsTransaction) {
        await transaction.rollback();
    }
    throw error;
  }
}
