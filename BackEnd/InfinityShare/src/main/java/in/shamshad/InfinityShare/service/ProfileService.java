package in.shamshad.InfinityShare.service;

import in.shamshad.InfinityShare.DTO.ProfileDTO;
import in.shamshad.InfinityShare.document.ProfileDocument;
import in.shamshad.InfinityShare.document.UserCredits;
import in.shamshad.InfinityShare.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class ProfileService {
    private final ProfileRepository profileRepository;
    private final UserCreditService userCreditService;


    public ProfileDTO createProfile(ProfileDTO profileDTO) {
        if (profileDTO.getClerkId() == null || profileDTO.getClerkId().isEmpty()) {
            throw new IllegalArgumentException("clerkId must not be null or empty");
        }

        ProfileDocument existingProfile = profileRepository.findByClerkId(profileDTO.getClerkId());

        if (existingProfile != null) {
            return updateProfile(profileDTO);
        }

        ProfileDocument profile = ProfileDocument.builder()
                .clerkId(profileDTO.getClerkId())
                .email(profileDTO.getEmail())
                .firstName(profileDTO.getFirstName())
                .lastName(profileDTO.getLastName())
                .photoUrl(profileDTO.getPhotoUrl()) // FIXED: was missing
                .credits(5)
                .createdAt(Instant.now())
                .build();

        profile = profileRepository.save(profile);

        // FIXED: create user_credits when new profile is created
        userCreditService.createInitialCredits(profileDTO.getClerkId());

        return ProfileDTO.builder()
                .id(profile.getId())              // FIXED: was missing
                .clerkId(profile.getClerkId())
                .email(profile.getEmail())
                .firstName(profile.getFirstName())
                .lastName(profile.getLastName())
                .photoUrl(profile.getPhotoUrl())  // FIXED: was missing
                .credits(profile.getCredits())
                .createdAt(profile.getCreatedAt())
                .build();
    }

    public ProfileDTO updateProfile(ProfileDTO profileDTO) {
        ProfileDocument existingProfile = profileRepository.findByClerkId(profileDTO.getClerkId());

        if (existingProfile != null) {
            // FIXED: was isEmpty() — should be !isEmpty()
            if (profileDTO.getEmail() != null && !profileDTO.getEmail().isEmpty()) {
                existingProfile.setEmail(profileDTO.getEmail());
            }
            if (profileDTO.getFirstName() != null && !profileDTO.getFirstName().isEmpty()) {
                existingProfile.setFirstName(profileDTO.getFirstName());
            }
            if (profileDTO.getLastName() != null && !profileDTO.getLastName().isEmpty()) {
                existingProfile.setLastName(profileDTO.getLastName());
            }
            if (profileDTO.getPhotoUrl() != null && !profileDTO.getPhotoUrl().isEmpty()) {
                existingProfile.setPhotoUrl(profileDTO.getPhotoUrl());
            }

            existingProfile = profileRepository.save(existingProfile); // FIXED: capture result

            return ProfileDTO.builder()
                    .id(existingProfile.getId())
                    .clerkId(existingProfile.getClerkId())
                    .email(existingProfile.getEmail())
                    .firstName(existingProfile.getFirstName())
                    .lastName(existingProfile.getLastName())
                    .photoUrl(existingProfile.getPhotoUrl())
                    .credits(existingProfile.getCredits()) // FIXED: was missing
                    .createdAt(existingProfile.getCreatedAt())
                    .build();
        }

        return null;
    }

    public boolean existsByClerkId(String clerkId) {
        return profileRepository.existsByClerkId(clerkId);
    }

    public void deleteProfile(String clerkId) {
        ProfileDocument existingProfile = profileRepository.findByClerkId(clerkId);
        if (existingProfile != null) {
            profileRepository.delete(existingProfile);
        }
    }

    public  ProfileDocument getCurrentProfile(){
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new UsernameNotFoundException("User not Authenticated");
        }
        String clerkId = auth.getName();
        ProfileDocument profile = profileRepository.findByClerkId(clerkId);
        if (profile == null) {
            // Optionally auto-create profile or just return null
            // For now, let's return null and handle it in caller
            return null;
        }
        return profile;
    }
    public Boolean hasEnoughCredits(int requiredCredits) {
        ProfileDocument profile = getCurrentProfile();
        if (profile == null) {
            throw new RuntimeException("Profile not found");
        }
        String clerkId = profile.getClerkId();
        return userCreditService.hasEnoughCredits(clerkId,requiredCredits);
    }
}