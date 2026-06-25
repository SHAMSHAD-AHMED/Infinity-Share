package in.shamshad.InfinityShare.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class PaymentDTO {
    private String planId;   // e.g. "pro", "ultimate"
    private String period;   // "monthly" or "yearly"
    private Integer amount;  // in rupees (frontend sends rupees; backend converts to paise)
    private String currency;
    private Integer credits;
    private Boolean success;
    private String message;
    private String orderId;
    private String razorpayKeyId; // returned to frontend so it can open checkout
}