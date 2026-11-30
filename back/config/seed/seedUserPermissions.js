import User from "../../models/user.js";
import Permission from "../../models/permission.js";

const seedUserPermissions = async () => {
  try {
    const users = await User.findAll();
    const permissions = await Permission.findAll();

    const getPermissions = (names) =>
      permissions.filter(permission => names.includes(permission.name));

    for (const user of users) {
      let perms = [];

      switch (user.role) {
        case "ADMIN":
          perms = permissions;
          break;

        case "GERANT":
          perms = getPermissions([
            "VIEW_ORDER",
            "VIEW_PAYMENT",
            "VIEW_BEER", "CREATE_BEER", "UPDATE_BEER",
            "VIEW_BAR", "CREATE_BAR", "UPDATE_BAR", "DELETE_BAR",
            "VIEW_STOCK", "MANAGE_STOCK",
            "VIEW_ANALYTICS",
            "CREATE_USER", "UPDATE_USER", "VIEW_USER",
            "ASSIGN_PERMISSIONS"
          ]);
          break;

        case "BARMAN":
          perms = getPermissions([
            "CREATE_ORDER", "UPDATE_ORDER", "DELETE_ORDER", "VIEW_ORDER",
            "VIEW_STOCK", "MANAGE_STOCK",
            "VIEW_PAYMENT", "CREATE_PAYMENT", "UPDATE_PAYMENT",
            "VIEW_BEER", "CREATE_BEER", "UPDATE_BEER"
          ]);
          break;

        case "SERVEUR":
        case "STAGIAIRE":
          perms = getPermissions([
            "CREATE_ORDER", "UPDATE_ORDER", "VIEW_ORDER",
            "VIEW_PAYMENT"
          ]);
          break;

        case "RH":
          perms = getPermissions([
            "CREATE_USER", "UPDATE_USER", "VIEW_USER",
            "ASSIGN_PERMISSIONS"
          ]);
          break;

        default:
          perms = [];
      }

      const existingPermissions = await user.getPermissions();
      const existingIds = new Set(
        existingPermissions.map(permission => permission.id)
      );

      const missingPermissions = perms.filter(
        permission => !existingIds.has(permission.id)
      );

      if (missingPermissions.length > 0) {
        await user.addPermissions(missingPermissions);
      }
    }

    console.log("UserPermissions seeded successfully.");
  } catch (error) {
    console.error("Error seeding UserPermissions:", error);
    throw error;
  }
};

export default seedUserPermissions;
