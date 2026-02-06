const express = require('express');
const router = express.Router();

const dropOffController = require('../../controllers/transport/dropOffController')

router.post('/', dropOffController.createDropOffPoint);

router.get('/', dropOffController.getDropOffPoints);

router.get('/:id', dropOffController.getDropOffById)

router.put('/:id', dropOffController.updateDropOffPoints);

router.delete('/:id', dropOffController.deleteDropOffPoints);

// Google Maps API routes
router.get('/bus/:busId/route', dropOffController.getBusRoute);
router.get('/bus/:busId/eta/:dropOffPointId', dropOffController.getETA);
router.get('/bus/:busId/proximity', dropOffController.checkProximity);
router.put('/bus/:busId/location', dropOffController.updateBusLocation);

module.exports = router;