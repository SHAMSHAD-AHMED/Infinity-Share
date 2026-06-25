package in.shamshad.InfinityShare.controller;

import in.shamshad.InfinityShare.document.PaymentTransaction;
import in.shamshad.InfinityShare.repository.PaymentTransactionRepository;
import in.shamshad.InfinityShare.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/transactions")
public class TransactionController {

    private final PaymentTransactionRepository paymentTransactionRepository;
    private final ProfileService profileService;


    @GetMapping
    public ResponseEntity<?> getTransactions() {
        try {
            String clerkId = profileService.getCurrentProfile().getClerkId();
            List<PaymentTransaction> transactions =
                    paymentTransactionRepository.findByClerkIdOrderByTransactionDateDesc(clerkId);
            return ResponseEntity.ok(transactions);
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }
}
