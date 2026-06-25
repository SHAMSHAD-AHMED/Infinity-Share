package in.shamshad.InfinityShare.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


import java.time.Instant;
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProfileDTO {
    private String id;
    private String firstName;
    private String lastName;
    private String email;
    private String clerkId;
    private int credits;
    private String photoUrl;
    private Instant createdAt;

}
