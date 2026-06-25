package in.shamshad.InfinityShare.repository;

import in.shamshad.InfinityShare.document.ProfileDocument;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ProfileRepository extends MongoRepository<ProfileDocument, String> {
    Optional<ProfileDocument>findByEmail(String email);
    ProfileDocument findByClerkId(String clerkID);

        Boolean existsByClerkId(String clerkID);

}
