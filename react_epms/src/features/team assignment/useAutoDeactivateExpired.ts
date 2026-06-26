// features/team assignment/useAutoDeactivateExpired.ts

import { useCallback, useEffect, useRef, useState } from 'react';
import type { TeamAssignment } from '../../types/teamAssignmentTypes';

interface UseAutoDeactivateExpiredProps {
    assignments: TeamAssignment[];
    onDeactivate: (id: number, reason: string) => Promise<void>;
    showToast?: (message: string, type: 'success' | 'error' | 'info') => void;
    enabled?: boolean;
    checkIntervalMs?: number;
}

export const useAutoDeactivateExpired = ({
    assignments,
    onDeactivate,
    showToast,
    enabled = true,
    checkIntervalMs = 30000,
}: UseAutoDeactivateExpiredProps) => {
    const [isChecking, setIsChecking] = useState(false);
    const [lastCheckTime, setLastCheckTime] = useState<Date | null>(null);
    const [expiredCount, setExpiredCount] = useState(0);
    const [expiringSoonCount, setExpiringSoonCount] = useState(0);
    const isDeactivating = useRef(false);
    const initialCheckDone = useRef(false);

    // ✅ FIXED: Check if assignment is expired (including today)
    const isExpired = useCallback((assignment: TeamAssignment): boolean => {
        if (!assignment.effectiveTo) return false;
        if (assignment.status !== 'ACTIVE') return false;
        
        const expiryDate = new Date(assignment.effectiveTo);
        const today = new Date();
        
        // Reset time to midnight for accurate date comparison
        today.setHours(0, 0, 0, 0);
        expiryDate.setHours(0, 0, 0, 0);
        
        // ✅ FIXED: Use <= to include today as expired
        // If effectiveTo is today or earlier, it's expired
        const isExpiredDate = expiryDate <= today;
        
        // Debug log for today's date
        if (expiryDate.getTime() === today.getTime()) {
            console.log(`📅 Team "${assignment.teamName}" expires TODAY - marking as expired`);
        }
        
        return isExpiredDate;
    }, []);

    // ✅ FIXED: Check if assignment is expiring soon (next 1-7 days, excluding today)
    const isExpiringSoon = useCallback((assignment: TeamAssignment): boolean => {
        if (!assignment.effectiveTo) return false;
        if (assignment.status !== 'ACTIVE') return false;
        
        const expiryDate = new Date(assignment.effectiveTo);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        expiryDate.setHours(0, 0, 0, 0);
        
        // Don't show "expiring soon" if it expires today (that's expired)
        if (expiryDate.getTime() === today.getTime()) return false;
        
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const sevenDaysFromNow = new Date(today);
        sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
        
        // Expiring soon: between tomorrow and 7 days from now
        return expiryDate >= tomorrow && expiryDate <= sevenDaysFromNow;
    }, []);

    const checkAndDeactivateExpired = useCallback(async (showNotification = false) => {
        if (!enabled) return 0;
        if (isDeactivating.current) return 0;
        
        isDeactivating.current = true;
        setIsChecking(true);
        
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            console.log('🔍 Date check:', {
                today: today.toISOString(),
                assignmentsCount: assignments.length
            });
            
            // Filter expired assignments (including today)
            const expiredAssignments = assignments.filter(assignment => isExpired(assignment));
            
            // Filter expiring soon (tomorrow to 7 days)
            const expiringSoonAssignments = assignments.filter(assignment => isExpiringSoon(assignment));
            
            console.log('Results:', {
                expired: expiredAssignments.length,
                expiringSoon: expiringSoonAssignments.length
            });
            
            // Log details
            if (expiredAssignments.length > 0) {
                expiredAssignments.forEach(exp => {
                    console.log(`❌ EXPIRED: ${exp.teamName} (${exp.effectiveTo})`);
                });
            }
            if (expiringSoonAssignments.length > 0) {
                expiringSoonAssignments.forEach(exp => {
                    console.log(`⚠️ EXPIRING SOON: ${exp.teamName} (${exp.effectiveTo})`);
                });
            }
            
            setExpiredCount(expiredAssignments.length);
            setExpiringSoonCount(expiringSoonAssignments.length);
            
            let deactivatedCount = 0;
            
            // Auto-deactivate expired assignments (including today's)
            if (expiredAssignments.length > 0) {
                for (const assignment of expiredAssignments) {
                    try {
                        console.log(`🔄 Auto-deactivating: ${assignment.teamName} (expired on ${assignment.effectiveTo})`);
                        await onDeactivate(assignment.id, `Auto-deactivated: Expired on ${assignment.effectiveTo}`);
                        deactivatedCount++;
                    } catch (error) {
                        console.error(`Failed to deactivate ${assignment.teamName}:`, error);
                    }
                }
                
                if (showNotification && deactivatedCount > 0) {
                    showToast?.(`✅ ${deactivatedCount} expired team(s) have been deactivated`, 'success');
                }
                
                setLastCheckTime(new Date());
                return deactivatedCount;
            } else if (showNotification && expiringSoonAssignments.length > 0) {
                // Only show expiring soon notification when manually checking
                showToast?.(`⚠️ ${expiringSoonAssignments.length} team(s) will expire within 7 days`, 'info');
            } else if (showNotification && expiredAssignments.length === 0 && expiringSoonAssignments.length === 0) {
                showToast?.('No expired or expiring team assignments found', 'info');
            }
            
            setLastCheckTime(new Date());
        } catch (error) {
            console.error('Auto-deactivation check failed:', error);
            if (showNotification) {
                showToast?.('Failed to check expired assignments', 'error');
            }
        } finally {
            setIsChecking(false);
            isDeactivating.current = false;
        }
        
        return 0;
    }, [assignments, onDeactivate, enabled, showToast, isExpired, isExpiringSoon]);
    
    // Run initial check after component mounts
    useEffect(() => {
        if (!enabled || initialCheckDone.current) return;
        
        const timer = setTimeout(() => {
            console.log('Running initial auto-deactivate check...');
            checkAndDeactivateExpired(false);
            initialCheckDone.current = true;
        }, 3000);
        
        return () => clearTimeout(timer);
    }, [enabled, checkAndDeactivateExpired]);
    
    // Run check when assignments change
    useEffect(() => {
        if (!enabled || !initialCheckDone.current) return;
        checkAndDeactivateExpired(false);
    }, [assignments.length, enabled, checkAndDeactivateExpired]);
    
    // Set up periodic checking
    useEffect(() => {
        if (!enabled) return;
        
        const interval = setInterval(() => {
            checkAndDeactivateExpired(false);
        }, checkIntervalMs);
        
        return () => clearInterval(interval);
    }, [checkAndDeactivateExpired, enabled, checkIntervalMs]);
    
    return {
        checkAndDeactivateExpired,
        isChecking,
        lastCheckTime,
        expiredCount,
        expiringSoonCount,
        isExpired,
        isExpiringSoon,
    };
};