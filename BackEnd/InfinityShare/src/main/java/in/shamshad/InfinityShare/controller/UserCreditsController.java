package in.shamshad.InfinityShare.controller;

import in.shamshad.InfinityShare.DTO.UserCreditsDTO;
import in.shamshad.InfinityShare.document.UserCredits;
import in.shamshad.InfinityShare.service.ProfileService;
import in.shamshad.InfinityShare.service.UserCreditService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/users")
public class UserCreditsController {
    private final UserCreditService userCreditService;
    @GetMapping("/credits")
    public ResponseEntity<?> getUserCredits(){
      UserCredits userCredits=  userCreditService.getUserCredits();
       UserCreditsDTO response= UserCreditsDTO.builder()
                .credits(userCredits.getCredits())
                .plan(userCredits.getPlan())
                .build();

       return ResponseEntity.ok(response);


    }
}
