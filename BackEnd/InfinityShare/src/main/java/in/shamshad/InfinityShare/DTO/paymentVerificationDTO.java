package in.shamshad.InfinityShare.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class paymentVerificationDTO {
    private String razorpay_payment_id;
    private String razorpay_signature;
    private String razorpay_order_id;
    private String planId;   // "pro" or "ultimate" (lowercase from frontend)
    private String period;   // "monthly" or "yearly"
}
