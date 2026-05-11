from sqlmodel import Session, select, func
from database import engine
from models import Order, User
from datetime import datetime, timedelta

def diagnose_stats():
    with Session(engine) as session:
        # Total counts
        user_count = session.exec(select(func.count(User.id))).one()
        order_count = session.exec(select(func.count(Order.id))).one()
        
        print(f"Total Users: {user_count}")
        print(f"Total Orders: {order_count}")
        
        # Last 10 orders dates
        recent_orders = session.exec(select(Order).order_by(Order.created_at.desc()).limit(10)).all()
        print("\nRecent Orders Dates:")
        for o in recent_orders:
            print(f"ID: {o.id}, Created At: {o.created_at}, Total: {o.total}, Status: {o.order_status}")
            
        # Check current time
        now = datetime.utcnow()
        print(f"\nCurrent Server Time (UTC): {now}")
        
        # Test my trend calculation logic
        all_orders_7d = session.exec(select(Order).where(Order.created_at >= now - timedelta(days=7))).all()
        print(f"\nOrders in last 7 days: {len(all_orders_7d)}")

if __name__ == "__main__":
    diagnose_stats()
