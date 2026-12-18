
package com.electricity.calculator.service;

import com.electricity.calculator.model.Customer;
import com.electricity.calculator.repository.CustomerRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {

        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Register a new customer
    public Customer registerCustomer(Customer customer) {

        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        if (customerRepository.existsByMeterNumber(customer.getMeterNumber())) {
            throw new RuntimeException("Meter number already registered!");
        }

        // Encrypt password before saving
        customer.setPassword(
                passwordEncoder.encode(customer.getPassword())
        );

        return customerRepository.save(customer);
    }

    // Customer Login
    public Customer loginCustomer(String email, String password) {

        // Find customer by email
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password")
                );

        // Verify encrypted password
        if (!passwordEncoder.matches(password, customer.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        return customer;
    }

    // Get all customers
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // Get customer by ID
    public Optional<Customer> getCustomerById(Long id) {
        return customerRepository.findById(id);
    }

    // Get customer by email
    public Optional<Customer> getCustomerByEmail(String email) {
        return customerRepository.findByEmail(email);
    }

    // Update Customer Connection Status
    public Customer updateConnectionStatus(Long customerId, String status) {

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found.")
                );

        if (!status.equalsIgnoreCase("Approved") &&
                !status.equalsIgnoreCase("Rejected")) {

            throw new RuntimeException("Invalid connection status.");
        }

        customer.setConnectionStatus(status);

        return customerRepository.save(customer);
    }

}
