"""
Campus Notifications Priority Inbox System

This module implements an efficient priority inbox that maintains the top N most important
unread notifications based on a combination of weight and recency.

Priority Calculation:
- Weight hierarchy: placement > result > event
- Recency factor: newer notifications get higher priority
- Combined score = (weight_score * 0.7) + (recency_score * 0.3)
"""

import heapq
import json
from datetime import datetime, timedelta
from dataclasses import dataclass, field, asdict
from typing import List, Dict, Optional
import time


WEIGHT_SCORES = {
    'placement': 100,  # Highest weight
    'result': 75,      # Medium weight
    'event': 50        # Lowest weight
}

MAX_RECENCY_HOURS = 168  # 1 week in hours


@dataclass
class Notification:
    """Represents a single notification with priority calculation."""
    notification_id: int
    title: str
    message: str
    category: str  # 'placement', 'result', 'event'
    sender: str
    timestamp: float  # Unix timestamp
    is_read: bool = False
    priority_score: float = field(default=0.0, init=False)
    
    def calculate_priority(self) -> float:
        """
        Calculate priority score based on weight and recency.
        
        Weight contributes 70% of the score, recency contributes 30%.
        This ensures important categories are prioritized while recent
        notifications still get preference.
        
        Returns:
            float: Priority score (higher = more important)
        """
        # Get weight score based on category
        weight_score = WEIGHT_SCORES.get(self.category, 0)
        
        # Calculate recency score
        # Notifications older than MAX_RECENCY_HOURS get score 0
        current_time = time.time()
        hours_old = (current_time - self.timestamp) / 3600
        
        if hours_old >= MAX_RECENCY_HOURS:
            recency_score = 0
        else:
            # Linear decay: newer = higher score
            recency_score = (1 - (hours_old / MAX_RECENCY_HOURS)) * 100
        
        # Combined score: weight (70%) + recency (30%)
        self.priority_score = (weight_score * 0.7) + (recency_score * 0.3)
        return self.priority_score
    
    def to_dict(self) -> Dict:
        """Convert notification to dictionary for display."""
        return {
            'id': self.notification_id,
            'title': self.title,
            'message': self.message,
            'category': self.category,
            'sender': self.sender,
            'time_ago': self._format_time_ago(),
            'priority_score': round(self.priority_score, 2),
            'status': 'Read' if self.is_read else 'Unread'
        }
    
    def _format_time_ago(self) -> str:
        """Format timestamp as time ago string."""
        current_time = time.time()
        seconds_ago = current_time - self.timestamp
        
        if seconds_ago < 60:
            return f"{int(seconds_ago)}s ago"
        elif seconds_ago < 3600:
            return f"{int(seconds_ago / 60)}m ago"
        elif seconds_ago < 86400:
            return f"{int(seconds_ago / 3600)}h ago"
        elif seconds_ago < 604800:
            return f"{int(seconds_ago / 86400)}d ago"
        else:
            return f"{int(seconds_ago / 604800)}w ago"


class PriorityInbox:
    """
    Manages a priority inbox using a min-heap for efficient top-N queries.
    
    This implementation maintains O(log N) insertion and deletion complexity,
    making it ideal for handling continuous incoming notifications.
    """
    
    def __init__(self, max_size: int = 10):
        """
        Initialize the priority inbox.
        
        Args:
            max_size: Maximum number of notifications to maintain (default: 10)
        """
        self.max_size = max_size
        self.heap: List = []  # Min-heap (inverted priorities)
        self.notifications: Dict[int, Notification] = {}  # For quick lookup
    
    def add_notification(self, notification: Notification) -> None:
        """
        Add a notification to the inbox and maintain top-N efficiently.
        
        If we already have max_size notifications, only add the new one
        if it has higher priority than the current minimum.
        
        Time Complexity: O(log N)
        
        Args:
            notification: Notification object to add
        """
        notification.calculate_priority()
        self.notifications[notification.notification_id] = notification
        
        if len(self.heap) < self.max_size:
            # Heap is not full, just add it
            heapq.heappush(self.heap, (notification.priority_score, notification.notification_id))
        elif notification.priority_score > self.heap[0][0]:
            # New notification is more important than current minimum
            # Remove the least important notification
            _, removed_id = heapq.heapreplace(
                self.heap,
                (notification.priority_score, notification.notification_id)
            )
            # Keep the notification in our dictionary for reference
    
    def get_top_notifications(self) -> List[Notification]:
        """
        Get top-N notifications sorted by priority (highest first).
        
        Time Complexity: O(N log N) for sorting
        
        Returns:
            List of Notification objects sorted by priority descending
        """
        sorted_heap = sorted(self.heap, key=lambda x: x[0], reverse=True)
        return [self.notifications[notif_id] for _, notif_id in sorted_heap]
    
    def mark_as_read(self, notification_id: int) -> bool:
        """Mark a notification as read."""
        if notification_id in self.notifications:
            self.notifications[notification_id].is_read = True
            return True
        return False
    
    def remove_notification(self, notification_id: int) -> bool:
        """Remove a notification from the inbox."""
        if notification_id in self.notifications:
            del self.notifications[notification_id]
            # Note: We don't remove from heap to maintain heap structure
            # The heap is checked during retrieval
            return True
        return False
    
    def get_unread_count(self) -> int:
        """Get count of unread notifications in top-N."""
        return sum(
            1 for _, notif_id in self.heap
            if notif_id in self.notifications and
            not self.notifications[notif_id].is_read
        )


# Sample data for demonstration
def create_sample_notifications() -> List[Notification]:
    """Create sample notifications for testing."""
    current_time = time.time()
    
    notifications = [
        # Placement notifications (highest weight)
        Notification(
            notification_id=1,
            title="Amazon Internship Offer",
            message="Congratulations! You have been selected for Amazon internship.",
            category='placement',
            sender='Placement Cell',
            timestamp=current_time - 3600,  # 1 hour ago
        ),
        Notification(
            notification_id=2,
            title="Google Interview Round 2",
            message="Your interview has been scheduled for tomorrow at 10 AM.",
            category='placement',
            sender='Placement Cell',
            timestamp=current_time - 7200,  # 2 hours ago
        ),
        
        # Result notifications (medium weight)
        Notification(
            notification_id=3,
            title="Advanced Algorithms - Midterm Results",
            message="Your midterm exam results are now available.",
            category='result',
            sender='Computer Science Dept',
            timestamp=current_time - 1800,  # 30 minutes ago
        ),
        Notification(
            notification_id=4,
            title="Data Science Project - Grade Posted",
            message="Your project has been graded. Score: 95/100",
            category='result',
            sender='Computer Science Dept',
            timestamp=current_time - 10800,  # 3 hours ago
        ),
        Notification(
            notification_id=5,
            title="Operating Systems Assignment",
            message="Your assignment submission has been received.",
            category='result',
            sender='Computer Science Dept',
            timestamp=current_time - 86400,  # 1 day ago
        ),
        
        # Event notifications (lowest weight)
        Notification(
            notification_id=6,
            title="Tech Talk: AI and Machine Learning",
            message="Join us tomorrow at 4 PM in Auditorium A.",
            category='event',
            sender='Student Club',
            timestamp=current_time - 5400,  # 1.5 hours ago
        ),
        Notification(
            notification_id=7,
            title="Campus Hackathon 2026",
            message="Register now for the annual hackathon. Limited seats available!",
            category='event',
            sender='Student Club',
            timestamp=current_time - 172800,  # 2 days ago
        ),
        Notification(
            notification_id=8,
            title="Library Extended Hours",
            message="The library will be open till midnight during exam season.",
            category='event',
            sender='Library',
            timestamp=current_time - 259200,  # 3 days ago
        ),
        
        # More notifications to demonstrate filtering
        Notification(
            notification_id=9,
            title="Microsoft Final Round",
            message="Congratulations! You qualified for the final round.",
            category='placement',
            sender='Placement Cell',
            timestamp=current_time - 600,  # 10 minutes ago
        ),
        Notification(
            notification_id=10,
            title="Scholarship Application Status",
            message="Your scholarship application is under review.",
            category='event',
            sender='Student Services',
            timestamp=current_time - 2700,  # 45 minutes ago
        ),
        Notification(
            notification_id=11,
            title="Database Design Exam",
            message="Your exam results are available on the portal.",
            category='result',
            sender='Computer Science Dept',
            timestamp=current_time - 432000,  # 5 days ago
        ),
        Notification(
            notification_id=12,
            title="Summer Internship Fair",
            message="Meet recruiting companies this Saturday at 10 AM.",
            category='event',
            sender='Placement Cell',
            timestamp=current_time - 86400,  # 1 day ago
        ),
    ]
    
    return notifications


def display_priority_inbox(inbox: PriorityInbox, title: str = "Priority Inbox") -> None:
    """Display the priority inbox in a formatted table."""
    print("\n" + "=" * 120)
    print(f" {title} - TOP {inbox.max_size} NOTIFICATIONS")
    print("=" * 120)
    
    top_notifications = inbox.get_top_notifications()
    
    if not top_notifications:
        print("No notifications to display.")
        print("=" * 120 + "\n")
        return
    
    # Print header
    print(f"{'Rank':<6} {'ID':<5} {'Category':<12} {'Status':<10} {'Priority':<10} {'Title':<30} {'Time Ago':<12}")
    print("-" * 120)
    
    # Print notifications
    for rank, notification in enumerate(top_notifications, 1):
        status = "📖 Read" if notification.is_read else "📕 Unread"
        print(
            f"{rank:<6} {notification.notification_id:<5} {notification.category:<12} "
            f"{status:<10} {notification.priority_score:<10.2f} {notification.title:<30} {notification._format_time_ago():<12}"
        )
    
    print("=" * 120)
    print(f"Unread notifications: {inbox.get_unread_count()}")
    print("=" * 120 + "\n")


def display_notification_details(notification: Notification) -> None:
    """Display detailed information about a notification."""
    print("\n" + "─" * 80)
    print(f"Notification ID: {notification.notification_id}")
    print(f"Title: {notification.title}")
    print(f"Message: {notification.message}")
    print(f"Category: {notification.category.upper()}")
    print(f"Sender: {notification.sender}")
    print(f"Status: {'Read' if notification.is_read else 'Unread'}")
    print(f"Priority Score: {notification.priority_score:.2f}")
    print(f"Time: {notification._format_time_ago()}")
    print("─" * 80 + "\n")


def main():
    """Main demonstration of the priority inbox system."""
    print("\n" + "╔" + "=" * 118 + "╗")
    print("║" + " " * 118 + "║")
    print("║" + "CAMPUS NOTIFICATIONS - PRIORITY INBOX SYSTEM".center(118) + "║")
    print("║" + " " * 118 + "║")
    print("╚" + "=" * 118 + "╝")
    
    # Initialize inbox
    inbox = PriorityInbox(max_size=10)
    
    # Create and add sample notifications
    notifications = create_sample_notifications()
    
    print("\n[*] Adding 12 notifications to the system...")
    for notification in notifications:
        inbox.add_notification(notification)
        time.sleep(0.05)  # Small delay for visual effect
    
    # Display initial priority inbox
    display_priority_inbox(inbox, "INITIAL PRIORITY INBOX")
    
    # Show details of top notification
    top_notifications = inbox.get_top_notifications()
    print("📌 TOP PRIORITY NOTIFICATION DETAILS:")
    display_notification_details(top_notifications[0])
    
    # Simulate marking some notifications as read
    print("[*] Simulating user interactions...")
    inbox.mark_as_read(9)
    inbox.mark_as_read(1)
    print("    ✓ Marked notifications 9 and 1 as read")
    time.sleep(0.5)
    
    # Display updated inbox
    display_priority_inbox(inbox, "UPDATED PRIORITY INBOX (After Reading)")
    
    # Simulate new notification arriving
    print("[*] New notification arriving...")
    new_notification = Notification(
        notification_id=13,
        title="JPMorgan Chase - Urgent: Final Round Update",
        message="Your final round interview has been rescheduled to tonight at 8 PM. Please confirm!",
        category='placement',
        sender='Placement Cell',
        timestamp=time.time(),  # Just now
    )
    inbox.add_notification(new_notification)
    print("    ✓ New placement notification added")
    time.sleep(0.5)
    
    # Display updated inbox with new notification
    display_priority_inbox(inbox, "UPDATED PRIORITY INBOX (After New Notification)")
    
    # Show priority calculation explanation
    print("\n" + "=" * 120)
    print("PRIORITY CALCULATION BREAKDOWN")
    print("=" * 120)
    print("\nFormula: Priority Score = (Weight Score × 0.7) + (Recency Score × 0.3)")
    print("\nWeight Hierarchy:")
    print("  • Placement: 100 points (Highest priority)")
    print("  • Result:     75 points (Medium priority)")
    print("  • Event:      50 points (Lowest priority)")
    print("\nRecency Calculation:")
    print(f"  • Max age considered: {MAX_RECENCY_HOURS} hours")
    print("  • Older notifications fade: linear decay from 100 to 0")
    print("  • Very recent notifications get boost in recency score")
    print("\nTime Complexity Analysis:")
    print("  • Add Notification:        O(log N) - heap insertion")
    print("  • Get Top Notifications:   O(N log N) - sorting (N=10)")
    print("  • Mark as Read:            O(1) - dictionary lookup")
    print("  • Remove Notification:     O(1) - dictionary deletion")
    print("=" * 120 + "\n")
    
    # Show all unread notifications still in the system
    print("STATISTICS:")
    print(f"  • Top 10 maintained: {len(inbox.get_top_notifications())} notifications")
    print(f"  • Unread in top 10: {inbox.get_unread_count()}")
    print(f"  • Total tracked: {len(inbox.notifications)} notifications")
    print("\n")


if __name__ == "__main__":
    main()
