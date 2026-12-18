
package com.electricity.calculator.controller;

import com.electricity.calculator.model.Customer;
import com.electricity.calculator.repository.CustomerRepository;
import com.electricity.calculator.billing.Bill;
import com.electricity.calculator.billing.BillRepository;
import com.electricity.calculator.payment.Payment;
import com.electricity.calculator.payment.PaymentRepository;
import com.electricity.calculator.service.AdminService;
import com.electricity.calculator.service.CustomerService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final CustomerRepository customerRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final AdminService adminService;
    private final CustomerService customerService;

    public AdminController(
            CustomerRepository customerRepository,
            BillRepository billRepository,
            PaymentRepository paymentRepository,
            AdminService adminService,
            CustomerService customerService) {

        this.customerRepository = customerRepository;
        this.billRepository = billRepository;
        this.paymentRepository = paymentRepository;
        this.adminService = adminService;
        this.customerService = customerService;
    }

    // ADMIN LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> adminLogin(
            @RequestBody Map<String, String> loginData) {

        String email = loginData.get("email");
        String password = loginData.get("password");

        if (email == null || password == null ||
                email.isBlank() || password.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email and password are required."));
        }

        boolean authenticated = adminService.login(email, password);

        if (authenticated) {
            return ResponseEntity.ok(
                    Map.of("message", "Admin login successful.")
            );
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Invalid email or password."));
    }

    // GET ALL CUSTOMERS
    @GetMapping("/customers")
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // UPDATE CONNECTION STATUS
    @PutMapping("/customers/{id}/status")
    public ResponseEntity<?> updateConnectionStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusData) {

        try {
            String status = statusData.get("status");

            if (status == null || status.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Status is required."));
            }

            Customer customer =
                    customerService.updateConnectionStatus(id, status);

            return ResponseEntity.ok(customer);

        } catch (RuntimeException error) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", error.getMessage()));
        }
    }

    // GET ALL BILLS
    @GetMapping("/bills")
    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    // GET ALL PAYMENTS
    @GetMapping("/payments")
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
}
