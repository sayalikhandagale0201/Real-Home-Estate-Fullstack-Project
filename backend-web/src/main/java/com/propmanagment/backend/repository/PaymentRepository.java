package com.propmanagment.backend.repository;

import com.propmanagment.backend.model.Payment;
import com.propmanagment.backend.model.Property;
import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByRenter(User renter);
    List<Payment> findByOwner(User owner);
    List<Payment> findByProperty(Property property);
    List<Payment> findByStatus(PaymentStatus status);
    List<Payment> findByPropertyAndRenter(Property property, User renter);
}