
package com.electricity.calculator.billing;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "*")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    // Generate a new bill
    @PostMapping("/generate")
    public ResponseEntity<?> generateBill(@RequestBody Bill bill) {

        try {
            Bill generatedBill = billService.generateBill(bill);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(generatedBill);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get all bills
    @GetMapping
    public ResponseEntity<List<Bill>> getAllBills() {
        return ResponseEntity.ok(billService.getAllBills());
    }

    // Get bills by customer ID
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Bill>> getCustomerBills(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
                billService.getCustomerBills(customerId)
        );
    }

    // Get bills by meter number
    @GetMapping("/meter/{meterNumber}")
    public ResponseEntity<List<Bill>> getMeterBills(
            @PathVariable String meterNumber) {

        return ResponseEntity.ok(
                billService.getMeterBills(meterNumber)
        );
    }
}
