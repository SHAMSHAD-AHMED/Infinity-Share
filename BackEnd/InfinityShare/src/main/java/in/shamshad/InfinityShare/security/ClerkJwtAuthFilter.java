package in.shamshad.InfinityShare.security;

import com.fasterxml.jackson.databind.JsonNode;        // FIXED: wrong package
import com.fasterxml.jackson.databind.ObjectMapper;    // FIXED: wrong package
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.security.PublicKey;
import java.util.Base64;
import java.util.Collections;

@Component
@RequiredArgsConstructor
@Slf4j
public class ClerkJwtAuthFilter extends OncePerRequestFilter {

    @Value("${clerk.issuer}")
    private String clerkIssuer;

    private final ClerkJwksProvider clerkJwksProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        // Hard-bypass for truly unauthenticated endpoints — no token expected at all
        if (
                request.getRequestURI().contains("/webhooks") ||
                request.getRequestURI().contains("/register") ||
                request.getRequestURI().contains("/public")
        ) {
            filterChain.doFilter(request, response);
            return;
        }

        // Skip OPTIONS requests for CORS
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            // Log it but proceed if it's a request that might be permitted by other filters or if we want SecurityConfig to handle it.
            // However, since we have .anyRequest().authenticated(), SC will block it if we don't set authentication.
            // For debugging, we can log.
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String token = authHeader.substring(7);
            String[] chunks = token.split("\\.");
            if (chunks.length < 3) {
                filterChain.doFilter(request, response);
                return;
            }

            String headerJson = new String(Base64.getUrlDecoder().decode(chunks[0]));
            ObjectMapper mapper = new ObjectMapper();
            JsonNode headerNode = mapper.readTree(headerJson);

            // FIXED: was if(has("kid")) — should error when kid is NOT present
            if (!headerNode.has("kid")) {
                filterChain.doFilter(request, response);
                return;
            }

            String kid = headerNode.get("kid").asText();
            PublicKey publicKey = clerkJwksProvider.getPublicKey(kid);

            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(publicKey)
                    .setAllowedClockSkewSeconds(60)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            if (claims.getIssuer() == null || !claims.getIssuer().startsWith(clerkIssuer)) {
                log.warn("Invalid issuer: {}. Expected to start with: {}", claims.getIssuer(), clerkIssuer);
                filterChain.doFilter(request, response);
                return;
            }
            
            String clerkId = claims.getSubject();

            UsernamePasswordAuthenticationToken authenticationToken =
                    new UsernamePasswordAuthenticationToken(
                            clerkId, null,
                            Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
                    );

            SecurityContextHolder.getContext().setAuthentication(authenticationToken);
            filterChain.doFilter(request, response);

        } catch (Exception e) {
            log.error("JWT Authentication failed: {}", e.getMessage(), e);
            filterChain.doFilter(request, response);
        }
    }
}