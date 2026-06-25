package in.shamshad.InfinityShare.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import in.shamshad.InfinityShare.DTO.PaymentDTO;
import in.shamshad.InfinityShare.DTO.paymentVerificationDTO;
import in.shamshad.InfinityShare.document.PaymentTransaction;
import in.shamshad.InfinityShare.document.ProfileDocument;
import in.shamshad.InfinityShare.repository.PaymentTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;



@Service
@RequiredArgsConstructor
public class PaymentService {

    private final ProfileService profileService;
    private final UserCreditService userCreditService;
    private final PaymentTransactionRepository paymentTransactionRepository;


    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public PaymentDTO createOrder(PaymentDTO paymentDTO) {
        try {
            ProfileDocument currentProfile = profileService.getCurrentProfile();
            String clerkId = currentProfile.getClerkId();

            // Razorpay expects amount in paise (1 INR = 100 paise)
            int amountInPaise = paymentDTO.getAmount() * 100;

            String currency = paymentDTO.getCurrency() != null ? paymentDTO.getCurrency() : "INR";

            RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", currency);
            orderRequest.put("receipt", "order_" + System.currentTimeMillis());

            Order order = razorpayClient.orders.create(orderRequest);
            String orderId = order.get("id");

            // Save a pending transaction record
            PaymentTransaction transaction = PaymentTransaction.builder()
                    .clerkId(clerkId)
                    .orderId(orderId)
                    .planId(paymentDTO.getPlanId())
                    .amount(paymentDTO.getAmount())
                    .currency(currency)
                    .status("PENDING")
                    .transactionDate(LocalDateTime.now())
                    .userEmail(currentProfile.getEmail())
                    .userName(currentProfile.getFirstName() + " " + currentProfile.getLastName())
                    .build();

            paymentTransactionRepository.save(transaction);

            return PaymentDTO.builder()
                    .orderId(orderId)
                    .razorpayKeyId(razorpayKeyId)   // frontend needs this to open checkout
                    .success(true)
                    .message("Order created successfully")
                    .build();

        } catch (Exception e) {
            return PaymentDTO.builder()
                    .success(false)
                    .message("Error creating order: " + e.getMessage())
                    .build();
        }
    }

    public PaymentDTO verifyPayment(paymentVerificationDTO request) {
        try {
            ProfileDocument currentProfile = profileService.getCurrentProfile();
            String clerkId = currentProfile.getClerkId();

            // Verify HMAC-SHA256 signature using hex encoding (Razorpay standard)
            String data = request.getRazorpay_order_id() + "|" + request.getRazorpay_payment_id();
            String generatedSignature = generateHmacSha256Hex(data, razorpayKeySecret);

            if (!generatedSignature.equals(request.getRazorpay_signature())) {
                updateTransactionStatus(request.getRazorpay_order_id(), "FAILED", request.getRazorpay_payment_id(), null);
                return PaymentDTO.builder()
                        .success(false)
                        .message("Payment verification failed: signature mismatch")
                        .build();
            }

            // Map plan name → credits to add
            int creditsToAdd = 0;
            String planName = "FREE";

            String planId = request.getPlanId() != null ? request.getPlanId().toLowerCase() : "";
            switch (planId) {
                case "pro":
                    creditsToAdd = 500;
                    planName = "PRO";
                    break;
                case "ultimate":
                    creditsToAdd = 20000;
                    planName = "ULTIMATE";
                    break;
                default:
                    updateTransactionStatus(request.getRazorpay_order_id(), "FAILED", request.getRazorpay_payment_id(), null);
                    return PaymentDTO.builder()
                            .success(false)
                            .message("Unknown plan: " + planId)
                            .build();
            }

            userCreditService.addCredits(creditsToAdd, planName, clerkId);
            updateTransactionStatus(request.getRazorpay_order_id(), "SUCCESS", request.getRazorpay_payment_id(), creditsToAdd);

            return PaymentDTO.builder()
                    .success(true)
                    .message("Payment verified successfully")
                    .credits(userCreditService.getUserCredits(clerkId).getCredits())
                    .build();

        } catch (Exception e) {
            try {
                updateTransactionStatus(request.getRazorpay_order_id(), "FAILED", request.getRazorpay_payment_id(), null);
            } catch (Exception ignored) { }

            return PaymentDTO.builder()
                    .success(false)
                    .message("Payment verification error: " + e.getMessage())
                    .build();
        }
    }

    /**
     * Razorpay uses HMAC-SHA256 with hex encoding (NOT Base64).
     */
    private String generateHmacSha256Hex(String data, String secret)
            throws NoSuchAlgorithmException, InvalidKeyException {

        SecretKeySpec secretKey =
                new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");

        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(secretKey);

        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));

        // Convert to lowercase hex string — this is what Razorpay sends
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }

    private void updateTransactionStatus(String orderId, String status, String paymentId, Integer creditsAdded) {
        paymentTransactionRepository.findByOrderId(orderId)
                .ifPresent(transaction -> {
                    transaction.setStatus(status);
                    transaction.setPaymentId(paymentId);
                    if (creditsAdded != null) {
                        transaction.setCreditsAdded(creditsAdded);
                    }
                    paymentTransactionRepository.save(transaction);
                });
    }
}

