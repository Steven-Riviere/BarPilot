import sequelize from "../../config/database.js";

import Commande from "../../models/commande.js";
import Table from "../../models/table.js";
import Bar from "../../models/bar.js";
import BarBiere from "../../models/barBiere.js";
import BiereCommande from "../../models/biereCommande.js";
import CommandePaiement from "../../models/commandePaiement.js";
import Paiement from "../../models/paiement.js";
import User from "../../models/user.js";

import { applyMovement } from "../../services/stockMovementService.js";

function randomDateWithin(days = 30) {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * days));

  const hours = [11, 12, 13, 18, 19, 20, 21, 22];
  date.setHours(hours[Math.floor(Math.random() * hours.length)]);
  date.setMinutes(Math.floor(Math.random() * 60));
  date.setSeconds(Math.floor(Math.random() * 60));
  date.setMilliseconds(0);

  return date;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

const seedCommande = async () => {
  const transaction = await sequelize.transaction();

  try {
    // =========================
    // ÉVITER LES DOUBLONS
    // =========================

    const existingOrders = await Commande.count({
      transaction
    });

    if (existingOrders > 0) {
      console.log("Commandes déjà présentes : seed ignoré.");
      await transaction.rollback();
      return;
    }

    // =========================
    // RÉCUPÉRATION DES DONNÉES
    // =========================

    const bars = await Bar.findAll({
      where: { type: "BAR" },
      transaction
    });

    const barIds = bars.map(bar => bar.id);

    const tables = await Table.findAll({
      where: { barId: barIds, active: true },
      transaction
    });

    const users = await User.findAll({
      where: { barId: barIds, active: true },
      transaction
    });

    const barBieres = await BarBiere.findAll({
      where: {
        barId: barIds,
        active: true
      },
      transaction
    });

    const paymentMethods = await Paiement.findAll({
      where: { active: true },
      transaction
    });

    if (
      !bars.length ||
      !tables.length ||
      !users.length ||
      !barBieres.length ||
      !paymentMethods.length
    ) {
      throw new Error("Données manquantes pour générer les commandes.");
    }

    // =========================
    // REGROUPEMENT PAR BAR
    // =========================

    const tablesByBar = new Map();
    const usersByBar = new Map();
    const stocksByBar = new Map();

    for (const table of tables) {
      if (!tablesByBar.has(table.barId)) {
        tablesByBar.set(table.barId, []);
      }

      tablesByBar.get(table.barId).push(table);
    }

    for (const user of users) {
      if (!usersByBar.has(user.barId)) {
        usersByBar.set(user.barId, []);
      }

      usersByBar.get(user.barId).push(user);
    }

    for (const stock of barBieres) {
      if (!stocksByBar.has(stock.barId)) {
        stocksByBar.set(stock.barId, []);
      }

      stocksByBar.get(stock.barId).push(stock);
    }

    let createdOrders = 0;
    let createdMovements = 0;

    // =========================
    // GÉNÉRATION DES COMMANDES
    // =========================

    for (let i = 0; i < 45; i++) {
      const table = pickRandom(tables);
      const barId = table.barId;

      const barUsers = usersByBar.get(barId) || [];

      const availableStocks = (stocksByBar.get(barId) || [])
        .filter(stock => stock.stock > 0);

      if (!barUsers.length || !availableStocks.length) {
        continue;
      }

      // On privilégie les comptes BARMAN et SERVEUR.
      const staff = barUsers.filter(user =>
        ["BARMAN", "SERVEUR"].includes(user.role)
      );

      if (!staff.length) {
        continue;
      }

      const user = pickRandom(staff);
      const orderDate = randomDateWithin(30);

      const order = await Commande.create({
        tableId: table.id,
        userId: user.id,
        date: orderDate,
        status: Math.random() > 0.25 ? "fini" : "en cours",
        price: 0
      }, { transaction });

      let total = 0;

      // Sélection de bières différentes.
      const selectedStocks = shuffle(availableStocks).slice(
        0,
        Math.min(
          1 + Math.floor(Math.random() * 4),
          availableStocks.length
        )
      );

      for (const stock of selectedStocks) {
        const quantity = 1 + Math.floor(
          Math.random() * Math.min(3, stock.stock)
        );

        const unitPrice = Number(stock.price);
        const lineTotal = quantity * unitPrice;

        // Création de la ligne de commande.
        await BiereCommande.create({
          commandeId: order.id,
          biereId: stock.biereId,
          quantity,
          unitPrice,
          totalPrice: lineTotal
        }, { transaction });

        // Décrémentation et historique via le service centralisé.
        await applyMovement({
          type: "OUT",
          quantity,
          biereId: stock.biereId,
          fromBarId: barId,
          userId: user.id,
          reason: "SALE",
          sourceType: "ORDER",
          sourceId: order.id,
          createdAt: orderDate,
          updatedAt: orderDate
        }, transaction);

        // Mise à jour de la quantité en mémoire pour les prochaines commandes.
        // Le stock en base a déjà été décrémenté par applyMovement().
        stock.stock -= quantity;

        total += lineTotal;
        createdMovements++;
      }

      // Mise à jour du prix total.
      await order.update({
        price: total
      }, { transaction });

      // Une commande terminée est considérée comme intégralement payée.
      if (order.status === "fini") {
        const paymentMethod = pickRandom(paymentMethods);

        await CommandePaiement.create({
          commandeId: order.id,
          paiementId: paymentMethod.id,
          amount: total,
          paid_at: orderDate
        }, { transaction });
      }

      createdOrders++;
    }

    await transaction.commit();

    console.log(
      `Seed commandes OK : ${createdOrders} commandes, ${createdMovements} mouvements.`
    );

  } catch (error) {
    await transaction.rollback();

    console.error("Seed commandes failed:", error);
    throw error;
  }
};

export default seedCommande;
