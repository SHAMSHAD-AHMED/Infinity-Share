package in.shamshad.InfinityShare.service;

import in.shamshad.InfinityShare.document.UserCredits;
import in.shamshad.InfinityShare.repository.UserCreditRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserCreditService {

    private final UserCreditRepository userCreditRepository;

    public UserCredits createInitialCredits(String clerkId) {
        return userCreditRepository.findByClerkId(clerkId)
                .orElseGet(() -> {
                    UserCredits userCredits = UserCredits.builder()
                            .clerkId(clerkId)
                            .credits(5)
                            .plan("Free")
                            .build();
                    return userCreditRepository.save(userCredits);
                });
    }

    public UserCredits getUserCredits(String clerkId) {
        return userCreditRepository.findByClerkId(clerkId)
                .orElseGet(() -> createInitialCredits(clerkId));
    }

    // ✅ Resolves clerkId directly from SecurityContext instead of via ProfileService
    public UserCredits getUserCredits() {
        String clerkId = resolveClerkId();
        return getUserCredits(clerkId);
    }

    // ✅ Two-arg overload — called by ProfileService.hasEnoughCredits(clerkId, credits)
    public Boolean hasEnoughCredits(String clerkId, int requiredCredits) {
        return getUserCredits(clerkId).getCredits() >= requiredCredits;
    }

    // ✅ One-arg overload — uses current authenticated user
    public Boolean hasEnoughCredits(int requiredCredits) {
        return getUserCredits().getCredits() >= requiredCredits;
    }

    public UserCredits consumeCredit() {
        String clerkId = resolveClerkId();
        UserCredits userCredits = getUserCredits(clerkId);

        if (userCredits.getCredits() <= 0) {
            return null;
        }

        userCredits.setCredits(userCredits.getCredits() - 1);
        return userCreditRepository.save(userCredits);
    }

    // ✅ Private helper — avoids duplicating SecurityContext logic
    private String resolveClerkId() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new UsernameNotFoundException("User not authenticated");
        }
        return auth.getName();
    }
    public UserCredits addCredits(Integer creditstoAdd, String plan,String clerkId) {
        UserCredits userCredits = userCreditRepository.findByClerkId(clerkId)
                .orElseGet(() -> createInitialCredits(clerkId));
        userCredits.setCredits(userCredits.getCredits() + creditstoAdd);
        userCredits.setPlan(plan);
        return userCreditRepository.save(userCredits);
    }
}