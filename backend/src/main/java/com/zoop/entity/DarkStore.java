package com.zoop.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "dark_stores")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DarkStore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String address;
    private Double lat;
    private Double lng;

    @Builder.Default
    private boolean active = true;
}
