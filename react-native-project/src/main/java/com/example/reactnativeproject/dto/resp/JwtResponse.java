package com.example.reactnativeproject.dto.resp;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String username;
    private String email;
    private List<String> roles;
    private String name;
}
