/**
 * @fileoverview Express Router for User Saved Study Resources.
 * Exposes protected RESTful endpoints for managing saved videos/study items.
 */

const express = require('express');
const router = express.Router();
const {
  getUserResources,
  createResource,
  updateResource,
  deleteResource
} = require('../controllers/resourceController');
const { protect } = require('../middlewares/authMiddleware');

// Apply JWT protection once so every resource CRUD operation receives req.user.id.
router.use(protect);

router.route('/')
  .get(getUserResources)
  .post(createResource);

router.route('/:id')
  .put(updateResource)
  .delete(deleteResource);

module.exports = router;