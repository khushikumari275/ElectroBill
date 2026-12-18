
package com.electricity.calculator.controller;

import com.electricity.calculator.model.Customer;
import com.electricity.calculator.service.CustomerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "*")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // Customer Login
    @PostMapping("/login")
    public ResponseEntity<?> loginCustomer(
            @RequestBody Customer customer) {

        try {
            Customer loggedInCustomer =
                    customerService.loginCustomer(
                            customer.getEmail(),
                            customer.getPassword()
                    );

            return ResponseEntity.ok(loggedInCustomer);

        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(e.getMessage());
        }
    }

    // Register customer
    @PostMapping("/register")
    public ResponseEntity<?> registerCustomer(
            @RequestBody Customer customer) {

        try {
            Customer savedCustomer =
                    customerService.registerCustomer(customer);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(savedCustomer);

        } catch (RuntimeException e) {
            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // Get all customers
    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers() {
        return ResponseEntity.ok(
                customerService.getAllCustomers()
        );
    }

    // Get customer by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomerById(@PathVariable Long id) {

        return customerService.getCustomerById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }
}
