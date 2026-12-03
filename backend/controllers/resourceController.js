/**
 * @fileoverview Controller for User Saved Study Resources (Full CRUD).
 * Allows authenticated users to save YouTube videos, view their study list,
 * edit personal notes/completion status, and delete saved items.
 */

const SavedResource = require('../models/SavedResource');

/**
 * @desc    Get all saved resources for the logged-in user
 * @route   GET /api/resources
 * @access  Private
 */
const getUserResources = async (req, res, next) => {
  try {
    const resources = await SavedResource.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: resources.length, data: resources });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Save a new video/resource to the user's study list
 * @route   POST /api/resources
 * @access  Private
 */
const createResource = async (req, res, next) => {
  try {
    const { videoId, title, channelTitle, studyNotes } = req.body;

    if (!videoId || !title) {
      const err = new Error('videoId and title are required to save a resource.');
      err.statusCode = 400;
      return next(err);
    }

    const resource = await SavedResource.create({
      // Owner scoping is assigned server-side from the verified JWT instead of request data.
      user: req.user.id,
      videoId,
      title,
      channelTitle: channelTitle || 'YouTube',
      studyNotes: studyNotes || ''
    });

    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update notes or completion status of a saved resource
 * @route   PUT /api/resources/:id
 * @access  Private
 */
const updateResource = async (req, res, next) => {
  try {
    const resource = await SavedResource.findOne({ _id: req.params.id, user: req.user.id });

    if (!resource) {
      const err = new Error('Saved resource not found.');
      err.statusCode = 404;
      return next(err);
    }

    if (req.body.studyNotes !== undefined) resource.studyNotes = req.body.studyNotes;
    // Boolean conversion prevents values such as strings from changing MongoDB field semantics.
    if (req.body.isCompleted !== undefined) resource.isCompleted = Boolean(req.body.isCompleted);

    const updated = await resource.save();
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a saved resource
 * @route   DELETE /api/resources/:id
 * @access  Private
 */
const deleteResource = async (req, res, next) => {
  try {
    const deleted = await SavedResource.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!deleted) {
      const err = new Error('Saved resource not found.');
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({ success: true, message: 'Resource removed from your study list.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserResources, createResource, updateResource, deleteResource };