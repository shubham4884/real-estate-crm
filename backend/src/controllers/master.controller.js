const { MasterData } = require('../models/master.model');
const ApiResponse = require('../utils/apiResponse');

/**
 * GET /api/v1/masters
 * Get all master data records with optional filtering
 */
const getAllMasters = async (req, res) => {
  const { source, status, type } = req.query;
  const filter = {};

  if (source) {
    filter.source = source;
  }
  if (status) {
    filter.status = status;
  }
  if (type) {
    filter.type = type;
  }

  try {
    const masters = await MasterData.find(filter).sort({ createdAt: -1 });
    return ApiResponse.success(res, masters);
  } catch (error) {
    return ApiResponse.internalServerError(res, 'Failed to fetch master data');
  }
};

/**
 * GET /api/v1/masters/:id
 * Get a single master data record
 */
const getMasterById = async (req, res) => {
  try {
    const master = await MasterData.findById(req.params.id);
    if (!master) {
      return ApiResponse.notFound(res, 'Master data not found');
    }
    return ApiResponse.success(res, master);
  } catch (error) {
    return ApiResponse.internalServerError(res, 'Failed to fetch master data');
  }
};

/**
 * POST /api/v1/masters
 * Create a new master data record
 */
const createMaster = async (req, res) => {
  try {
    const master = new MasterData({
      ...req.body,
      createdBy: req.user ? req.user.userId : undefined,
    });
    await master.save();
    return ApiResponse.created(res, master, 'Master data created successfully');
  } catch (error) {
    return ApiResponse.internalServerError(res, 'Failed to create master data');
  }
};

/**
 * PUT /api/v1/masters/:id
 * Update a master data record
 */
const updateMaster = async (req, res) => {
  try {
    const master = await MasterData.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!master) {
      return ApiResponse.notFound(res, 'Master data not found');
    }
    return ApiResponse.success(res, master, 'Master data updated successfully');
  } catch (error) {
    return ApiResponse.internalServerError(res, 'Failed to update master data');
  }
};

/**
 * DELETE /api/v1/masters/:id
 * Delete a master data record
 */
const deleteMaster = async (req, res) => {
  try {
    const master = await MasterData.findByIdAndDelete(req.params.id);
    if (!master) {
      return ApiResponse.notFound(res, 'Master data not found');
    }
    return ApiResponse.success(res, null, 'Master data deleted successfully');
  } catch (error) {
    return ApiResponse.internalServerError(res, 'Failed to delete master data');
  }
};

module.exports = {
  getAllMasters,
  getMasterById,
  createMaster,
  updateMaster,
  deleteMaster,
};
