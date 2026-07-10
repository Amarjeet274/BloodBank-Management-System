const BloodStock = require('../models/BloodStock');
const asyncHandler = require('express-async-handler');

const getBloodStock = asyncHandler(async (req, res) => {
  await BloodStock.initializeStock();
  const stock = await BloodStock.find({}).sort('bloodGroup');
  res.json(stock);
});

const updateStock = asyncHandler(async (req, res) => {
  const { bloodGroup, units } = req.body;
  const stock = await BloodStock.findOne({ bloodGroup });
  if (stock) {
    stock.unitsAvailable = units;
    stock.lastUpdated = Date.now();
    await stock.save();
    res.json(stock);
  } else {
    res.status(404);
    throw new Error('Blood group not found');
  }
});

const getUrgentRequirements = asyncHandler(async (req, res) => {
  const stock = await BloodStock.find({});
  const urgent = stock.map(item => {
    let urgency = 'Safe';
    if (item.unitsAvailable <= item.criticalThreshold) {
      urgency = 'Critical';
    } else if (item.unitsAvailable <= item.lowThreshold) {
      urgency = 'Low';
    } else if (item.unitsAvailable <= item.lowThreshold * 2) {
      urgency = 'Moderate';
    }
    return {
      bloodGroup: item.bloodGroup,
      unitsAvailable: item.unitsAvailable,
      urgency,
    };
  });
  res.json(urgent);
});

const getStockSummary = asyncHandler(async (req, res) => {
  const stock = await BloodStock.find({});
  const totalUnits = stock.reduce((sum, item) => sum + item.unitsAvailable, 0);
  const lowStockCount = stock.filter(item => item.unitsAvailable <= item.lowThreshold).length;
  const criticalStockCount = stock.filter(item => item.unitsAvailable <= item.criticalThreshold).length;
  
  res.json({
    totalUnits,
    lowStockCount,
    criticalStockCount,
    stockLevels: stock,
  });
});

module.exports = {
  getBloodStock,
  updateStock,
  getUrgentRequirements,
  getStockSummary,
};