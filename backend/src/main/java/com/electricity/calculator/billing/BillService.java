
package com.electricity.calculator.billing;

import com.electricity.calculator.model.Customer;
import com.electricity.calculator.repository.CustomerRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BillService {

    private final BillRepository billRepository;
    private final CustomerRepository customerRepository;

    public BillService(
            BillRepository billRepository,
            CustomerRepository customerRepository) {

        this.billRepository = billRepository;
        this.customerRepository = customerRepository;
    }

    // Generate Electricity Bill
    public Bill generateBill(Bill bill) {

        if (bill.getCustomerId() == null ||
                bill.getMeterNumber() == null ||
                bill.getMeterNumber().isBlank()) {

            throw new RuntimeException(
                    "Customer ID and Meter Number are required."
            );
        }

        // Check customer approval status
        Customer customer = customerRepository
                .findById(bill.getCustomerId())
                .orElseThrow(() ->
                        new RuntimeException("Customer not found.")
                );

        if (!"Approved".equalsIgnoreCase(
                customer.getConnectionStatus())) {

            throw new RuntimeException(
                    "Bill generation is allowed only for approved connections."
            );
        }

        // Verify meter number belongs to customer
        if (!customer.getMeterNumber().equals(bill.getMeterNumber())) {
            throw new RuntimeException(
                    "Meter number does not match this customer."
            );
        }

        if (bill.getCurrentReading() < bill.getPreviousReading()) {
            throw new RuntimeException(
                    "Current reading cannot be less than previous reading."
            );
        }

        if (bill.getRatePerUnit() <= 0) {
            throw new RuntimeException(
                    "Rate per unit must be greater than zero."
            );
        }

        // Calculate consumed units
        double units = bill.getCurrentReading()
                - bill.getPreviousReading();

        bill.setUnitsConsumed(units);

        // Calculate total amount
        double amount = units * bill.getRatePerUnit();

        bill.setTotalAmount(amount);

        System.out.println("Customer ID: " + bill.getCustomerId());
        System.out.println("Meter Number: " + bill.getMeterNumber());
        System.out.println("Units Consumed: " + bill.getUnitsConsumed());
        System.out.println("Total Amount: " + bill.getTotalAmount());

        return billRepository.save(bill);
    }


    // Update overdue bill statuses
    public void updateOverdueBills() {

        List<Bill> bills = billRepository.findAll();

        for (Bill bill : bills) {

            if (!"Paid".equalsIgnoreCase(bill.getPaymentStatus())
                    && bill.getDueDate() != null
                    && bill.getDueDate().isBefore(java.time.LocalDate.now())) {

                bill.setPaymentStatus("Overdue");
                billRepository.save(bill);
            }
        }
    }

    // Get all bills
    public List<Bill> getAllBills() {
        updateOverdueBills();
        return billRepository.findAll();
    }

    // Get bills by customer ID
    public List<Bill> getCustomerBills(Long customerId) {
        return billRepository.findByCustomerId(customerId);
    }

    // Get bills by meter number
    public List<Bill> getMeterBills(String meterNumber) {
        return billRepository.findByMeterNumber(meterNumber);
    }
}
