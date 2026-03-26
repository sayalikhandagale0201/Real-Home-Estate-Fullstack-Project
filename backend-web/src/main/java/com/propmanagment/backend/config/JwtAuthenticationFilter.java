package com.propmanagment.backend.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {

        String requestURI = request.getRequestURI();
        String method = request.getMethod();
        String contextPath = request.getContextPath();

        System.out.println("JwtAuthenticationFilter - Context Path: " + contextPath);
        System.out.println("JwtAuthenticationFilter - Request URI: " + requestURI);
        System.out.println("JwtAuthenticationFilter - Request Method: " + method);

        // ===== PUBLIC ENDPOINTS (no JWT required, just pass through) =====
        boolean isPublic = requestURI.startsWith("/api/auth") ||
                requestURI.startsWith("/api/users") ||
                requestURI.startsWith("/api/properties") ||
                requestURI.startsWith("/api/inquiries") ||
                requestURI.startsWith("/api/debug") ||
                requestURI.startsWith("/api/razorpay") ||

                // provider register + login
                (requestURI.equals("/api/providers") && "POST".equalsIgnoreCase(method)) ||
                (requestURI.equals("/api/providers/login") && "POST".equalsIgnoreCase(method)) ||

                // if you want all provider/bookings/categories publicly callable:
                requestURI.startsWith("/api/providers") ||
                requestURI.startsWith("/api/bookings") ||
                requestURI.startsWith("/api/categories") ||

                // CORS preflight
                "OPTIONS".equalsIgnoreCase(method);

        if (isPublic) {
            System.out.println("JwtAuthenticationFilter - Skipping JWT auth for public URI: " + requestURI);
            chain.doFilter(request, response);
            return;
        }

        // Existing JWT authentication logic
        final String requestTokenHeader = request.getHeader("Authorization");
        String username = null;
        String jwtToken = null;

        if (requestTokenHeader != null && requestTokenHeader.startsWith("Bearer ")) {
            jwtToken = requestTokenHeader.substring(7);
            try {
                username = jwtUtil.getUsernameFromToken(jwtToken);
                System.out.println("JwtAuthenticationFilter - Extracted username from token: " + username);
            } catch (Exception e) {
                System.out.println("JwtAuthenticationFilter - Unable to get JWT Token: " + e.getMessage());
            }
        } else {
            System.out.println("JwtAuthenticationFilter - No valid Authorization header found");
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            System.out.println("JwtAuthenticationFilter - Username present, validating token");
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);

            if (jwtUtil.validateToken(jwtToken, userDetails)) {
                System.out.println("JwtAuthenticationFilter - Token valid, setting SecurityContext authentication");
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities());
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            } else {
                System.out.println("JwtAuthenticationFilter - Token validation failed");
            }
        } else {
            if (username == null) {
                System.out.println("JwtAuthenticationFilter - No username extracted from token");
            } else {
                System.out.println("JwtAuthenticationFilter - Authentication already exists");
            }
        }

        chain.doFilter(request, response);
    }
}
