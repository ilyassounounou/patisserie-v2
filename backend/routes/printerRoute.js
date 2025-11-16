import express from "express";
import { 
  printToPrinter, 
  checkPrinterStatus, 
  getAvailablePrinters,
  printSimple,
  testPrinter
} from "../controllers/printerController.js";

const router = express.Router();

// Print endpoint
router.post("/print", printToPrinter);

// Simple print endpoint (fallback)
router.post("/print-simple", printSimple);

// Test printer connection
router.post("/test", testPrinter);

// Check printer status
router.get("/status", checkPrinterStatus);

// Get available printers
router.get("/printers", getAvailablePrinters);

export default router;