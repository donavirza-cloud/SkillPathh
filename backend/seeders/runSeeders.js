const { sequelize } = require('../models');
const { seedMasterData } = require('./seedMasterData');
const { seedDemoActivity } = require('./seedDemoActivity');

async function runSeeders({ closeConnection = true } = {}) {
  try {
    await sequelize.authenticate();
    await sequelize.transaction(async (transaction) => {
      const master = await seedMasterData(transaction);
      await seedDemoActivity(master, transaction);
    });
    console.log('[Seed] All master and demo data seeded successfully.');
    if (closeConnection) {
      await sequelize.close();
    }
  } catch (err) {
    console.error('[Seed] Error:', err);
    if (closeConnection) {
      process.exit(1);
    }
    throw err;
  }
}

if (require.main === module) {
  runSeeders();
}

module.exports = { runSeeders };
