const express = require("express")
const router = express.Router()

const reservationController =
require("../controllers/reservations")

router.get("/reservations",reservationController.getAll)

router.get("/reservations/:id",reservationController.getOne)

router.post("/reserveItems",reservationController.reserveItems)

router.post("/reserveACart",reservationController.reserveACart)

router.post("/cancelReserve/:id",reservationController.cancelReserve)

module.exports = router