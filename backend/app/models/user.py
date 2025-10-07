from app import db
from datetime import datetime
import json

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    
    # Location data
    city = db.Column(db.String(100), nullable=False)
    state = db.Column(db.String(50), nullable=False)
    zip_code = db.Column(db.String(10), nullable=False)
    
    # User preferences and interests
    interests = db.Column(db.Text)  # JSON string of interests
    is_new_to_area = db.Column(db.Boolean, default=False)
    moved_to_area_date = db.Column(db.Date)
    bio = db.Column(db.Text)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    created_events = db.relationship('Event', backref='organizer', lazy=True, foreign_keys='Event.organizer_id')
    
    def __repr__(self):
        return f'<User {self.email}>'
    
    def get_interests(self):
        """Get interests as a list"""
        if self.interests:
            return json.loads(self.interests)
        return []
    
    def set_interests(self, interests_list):
        """Set interests from a list"""
        self.interests = json.dumps(interests_list)
    
    def to_dict(self):
        """Convert user to dictionary"""
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'age': self.age,
            'city': self.city,
            'state': self.state,
            'zip_code': self.zip_code,
            'interests': self.get_interests(),
            'is_new_to_area': self.is_new_to_area,
            'moved_to_area_date': self.moved_to_area_date.isoformat() if self.moved_to_area_date else None,
            'bio': self.bio,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }