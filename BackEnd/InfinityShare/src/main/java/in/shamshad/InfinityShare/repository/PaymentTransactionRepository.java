package in.shamshad.InfinityShare.repository;

import in.shamshad.InfinityShare.document.PaymentTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentTransactionRepository extends MongoRepository<PaymentTransaction, String> {

    List<PaymentTransaction> findByClerkId(String clerkId);
    List<PaymentTransaction> findByClerkIdOrderByTransactionDateDesc(String clerkId);

    // Used by PaymentService to update a transaction by Razorpay order ID
    Optional<PaymentTransaction> findByOrderId(String orderId);
}
