import Commande from "../models/commande.js";
import Biere from "../models/biere.js";
import BiereCommande from "../models/biereCommande.js";
import Bar from "../models/bar.js";
import Table from "../models/table.js";
import BarBiere from "../models/barBiere.js";
import { Op } from "sequelize";

// Retourne l'instant UTC correspondant à minuit à Paris.
function getParisMidnightUtc(year, month, day) {
    const targetUtc = Date.UTC(year, month - 1, day);
    let timestamp = targetUtc;

    const formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Paris",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    });

    // Ajustement pour tenir compte du fuseau horaire et du changement d'heure.
    for (let i = 0; i < 3; i++) {
        const parts = formatter.formatToParts(new Date(timestamp));

        const values = {};
        for (const part of parts) {
            if (part.type !== "literal") {
                values[part.type] = Number(part.value);
            }
        }

        const displayedAsUtc = Date.UTC(
            values.year,
            values.month - 1,
            values.day,
            values.hour,
            values.minute,
            values.second
        );

        timestamp += targetUtc - displayedAsUtc;
    }

    return new Date(timestamp);
}

export async function getGlobalIncome() {
    const parisDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Paris",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const year = Number(parisDate.find((p) => p.type === "year").value);
    const month = Number(parisDate.find((p) => p.type === "month").value);
    const day = Number(parisDate.find((p) => p.type === "day").value);

    const startOfDay = getParisMidnightUtc(year, month, day);
    const startOfNextDay = getParisMidnightUtc(year, month, day + 1);

    const orders = await Commande.findAll({
        where: {
            status: "fini",
            date: {
                [Op.gte]: startOfDay,
                [Op.lt]: startOfNextDay
            }
        },
        attributes: ["price"]
    });

    const total = orders.reduce(
        (sum, order) => sum + (Number(order.price) || 0),
        0
    );

    return { total };
}

export async function getIncomeByBar(start, end) {
    const orderWhere = {
        status: "fini"
    };
    if (start || end) {
        orderWhere.date = {};
        if (start) {
            orderWhere.date[Op.gte] = new Date(start);
        }
        if (end) {
            orderWhere.date[Op.lt] = new Date(end);
        }
    }

    const bars = await Bar.findAll({
        where: { type: "BAR" },
        include: {
            model: Table,
            include: {
                model: Commande,
                where: orderWhere,
                required: false,
                attributes: ["id", "price", "date", "status"]
            }
        }
    });

    return bars.map((bar) => {
        const orders = bar.Tables?.flatMap(
            (table) => table.Commandes || []
        ) || [];

        const total = orders.reduce(
            (sum, order) => sum + (Number(order.price) || 0),
            0
        );

        return {
            barId: bar.id,
            name: bar.name,
            total,
            orderCount: orders.length,
            orders: orders.map((order) => ({
                date: order.date,
                price: Number(order.price) ||0
            }))
        };
    });
}

export async function getTopBeers(limit = 5) {
    const beers = await Biere.findAll({
        include: [
            {
                model: BiereCommande,
                attributes: ["quantity"]
            }
        ]
    });

    const result = beers.map((beer) => {
        const quantity_sold =
            beer.BiereCommandes?.reduce(
                (sum, biereCommande) =>
                    sum + (Number(biereCommande.quantity) || 0),
                0
            ) || 0;

        return {
            biereId: beer.id,
            name: beer.name,
            quantity_sold
        };
    });

    return result
        .sort((a, b) => b.quantity_sold - a.quantity_sold)
        .slice(0, limit);
}

export async function getSalesByPeriod(start, end) {
    if (!start || !end) {
        throw new Error("Missing start or end date");
    }

    const orders = await Commande.findAll({
        where: {
            status: "fini",
            date: {
                [Op.between]: [new Date(start), new Date(end)]
            }
        },
        attributes: ["price", "date"]
    });

    const total = orders.reduce(
        (sum, order) => sum + (Number(order.price) || 0),
        0
    );

    return {
        start,
        end,
        total,
        count: orders.length,
        orders: orders.map((order) => ({
            date: order.date,
            price: order.price
        }))
    };
}

export async function getStockUsage() {
    const stock = await BarBiere.findAll({
        include: [
            {
                model: Biere,
                attributes: ["name"],
                required: false
            },
            {
                model: Bar,
                attributes: ["name"],
                where: { type: "BAR" },
                required: true
            }
        ]
    });

    return stock.map((item) => ({
        barId: item.barId,
        biereId: item.biereId,
        beer_name: item.Biere?.name ?? "Unknown",
        bar_name: item.Bar?.name ?? "Unknown",
        stock: item.stock ?? 0
    }));
}
