package com.electricity.calculator.payment;

import com.electricity.calculator.billing.Bill;
import com.electricity.calculator.billing.BillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;

    public PaymentService(PaymentRepository paymentRepository,
                          BillRepository billRepository) {
        this.paymentRepository = paymentRepository;
        this.billRepository = billRepository;
    }

    @Transactional
    public Payment makePayment(Payment payment) {

        if (payment.getBillId() == null ||
                payment.getCustomerId() == null ||
                payment.getAmount() <= 0) {
            throw new RuntimeException("Invalid payment details.");
        }

        Bill bill = billRepository
                .findByIdAndCustomerId(
                        payment.getBillId(),
                        payment.getCustomerId()
                )
                .orElseThrow(() ->
                        new RuntimeException("Bill not found.")
                );

        if ("Paid".equalsIgnoreCase(bill.getPaymentStatus())) {
            throw new RuntimeException("This bill has already been paid.");
        }

        if (Double.compare(payment.getAmount(), bill.getTotalAmount()) != 0) {
            throw new RuntimeException("Payment amount does not match the bill.");
        }

        payment.setPaymentStatus("Success");

        Payment savedPayment = paymentRepository.save(payment);

        bill.setPaymentStatus("Paid");
        billRepository.save(bill);

        return savedPayment;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public List<Payment> getCustomerPayments(Long customerId) {
        return paymentRepository.findByCustomerId(customerId);
    }
}