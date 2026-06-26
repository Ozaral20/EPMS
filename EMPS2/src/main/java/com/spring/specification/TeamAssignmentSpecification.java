package com.spring.specification;

import com.spring.model.TeamAssignmentEntity;
import com.spring.model.TeamAssignmentStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public class TeamAssignmentSpecification {

    /**
     * Create a specification for filtering team assignments with multiple criteria
     * 
     * @param teamName       Team name (partial match, case insensitive)
     * @param departmentName Department name (partial match, case insensitive)
     * @param managerId      Manager ID (exact match)
     * @param status         Status (ACTIVE or INACTIVE)
     * @param isActive       Active flag (true/false)
     * @return Specification for use in JPA queries
     */
    public static Specification<TeamAssignmentEntity> filterBy(
            String teamName,
            String departmentName,
            Long managerId,
            String status,
            Boolean isActive) {

        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Filter by team name (like search)
            if (StringUtils.hasText(teamName)) {
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("teamName")),
                        "%" + teamName.toLowerCase() + "%"
                ));
            }

            // Filter by department name (like search)
            if (StringUtils.hasText(departmentName)) {
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("departmentName")),
                        "%" + departmentName.toLowerCase() + "%"
                ));
            }

            // Filter by manager ID (exact match)
            if (managerId != null && managerId > 0) {
                predicates.add(criteriaBuilder.equal(root.get("manager").get("id"), managerId));
            }

            // Filter by status (exact match)
            if (StringUtils.hasText(status)) {
                try {
                    predicates.add(criteriaBuilder.equal(root.get("status"), TeamAssignmentStatus.valueOf(status)));
                } catch (IllegalArgumentException e) {
                    // Invalid status value, ignore filter
                }
            }

            // Filter by isActive flag
            if (isActive != null) {
                predicates.add(criteriaBuilder.equal(root.get("isActive"), isActive));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

    /**
     * Specification to get only ACTIVE team assignments
     */
    public static Specification<TeamAssignmentEntity> isActive() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.equal(root.get("isActive"), true);
    }

    /**
     * Specification to get only INACTIVE team assignments
     */
    public static Specification<TeamAssignmentEntity> isInactive() {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.equal(root.get("isActive"), false);
    }

    /**
     * Specification to get team assignments by manager ID
     */
    public static Specification<TeamAssignmentEntity> byManagerId(Long managerId) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.equal(root.get("manager").get("id"), managerId);
    }

    /**
     * Specification to get team assignments by status
     */
    public static Specification<TeamAssignmentEntity> byStatus(TeamAssignmentStatus status) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.equal(root.get("status"), status);
    }

    /**
     * Specification to get team assignments by team name (exact match)
     */
    public static Specification<TeamAssignmentEntity> byTeamNameExact(String teamName) {
        return (root, query, criteriaBuilder) -> 
            criteriaBuilder.equal(criteriaBuilder.lower(root.get("teamName")), teamName.toLowerCase());
    }

    /**
     * Specification for searching across multiple fields (teamName, departmentName, manager name)
     */
    public static Specification<TeamAssignmentEntity> search(String searchTerm) {
        return (root, query, criteriaBuilder) -> {
            if (!StringUtils.hasText(searchTerm)) {
                return criteriaBuilder.conjunction();
            }

            String pattern = "%" + searchTerm.toLowerCase() + "%";
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("teamName")), pattern));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("departmentName")), pattern));
            predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("manager").get("staffName")), 
                    pattern
            ));

            return criteriaBuilder.or(predicates.toArray(new Predicate[0]));
        };
    }

    /**
     * Combined specification with search and filters
     */
    public static Specification<TeamAssignmentEntity> filterWithSearch(
            String teamName,
            String departmentName,
            Long managerId,
            String status,
            Boolean isActive,
            String search) {

        return Specification
                .where(filterBy(teamName, departmentName, managerId, status, isActive))
                .and(search(search));
    }
}