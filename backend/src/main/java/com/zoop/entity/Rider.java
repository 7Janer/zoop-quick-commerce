package com.zoop.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "riders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Rider {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String vehicleNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dark_store_id", nullable = false)
    private DarkStore darkStore;

    @Builder.Default
    private boolean active = true;
}
