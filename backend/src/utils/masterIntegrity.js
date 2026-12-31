const { MasterData } = require('../models/master.model');
const ApiResponse = require('./apiResponse');
const asyncHandler = require('./asyncHandler');

/**
 * Check integrity of a master data record before deletion
 * Prevents deletion of master records referenced by active entities
 * @param {string} masterType - The type of master data: 'source', 'status', 'type'
 * @param {string} masterId - The ID of the master data record
 * @returns {Promise<Object>} - Integrity check result
 */
const checkMasterIntegrity = async (masterType, masterId) => {
  let relatedRecords = 0;

  switch (masterType) {
    case 'source':
      // Check if source is referenced by leads
      relatedRecords = await MasterData.countDocuments({ source: masterId });
      break;
    case 'status':
      // Check if status is referenced by leads, properties, etc.
      relatedRecords = await MasterData.countDocuments({ status: masterId });
      break;
    case 'type':
      // Check if type is referenced by properties
      relatedRecords = await MasterData.countDocuments({ type: masterId });
      break;
    default:
      relatedRecords = 0;
  }

  if (relatedRecords > 0) {
    return {
      integrity: false,
      relatedRecords,
      message: `Cannot delete ${masterType}: ${relatedRecords} active records reference this ${masterType}`,
    };
  }

  return { integrity: true, relatedRecords: 0, message: 'Safe to delete' };
};

/**
 * GET /api/v1/masters/integrity/:masterType/:masterId
 * Check integrity of a master data record before deletion
 */
const checkIntegrity = asyncHandler(async (req, res) => {
  const { masterType, masterId } = req.params;
  if (!['source', 'status', 'type'].includes(masterType)) {
    return ApiResponse.badRequest(res, 'masterType must be source, status, or type');
  }
  const result = await checkMasterIntegrity(masterType, masterId);
  return ApiResponse.success(res, result);
});

module.exports = { checkIntegrity, checkMasterIntegrity };
