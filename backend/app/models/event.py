from app import db
from datetime import datetime
import json
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Association table for many-to-many relationship between users and events
event_attendees = db.Table('event_attendees',
    db.Column('user_id', db.Integer, db.ForeignKey('users.id'), primary_key=True),
    db.Column('event_id', db.Integer, db.ForeignKey('events.id'), primary_key=True),
    db.Column('rsvp_status', db.String(20), default='going'),
    db.Column('joined_at', db.DateTime, default=datetime.utcnow)
)

class Event(db.Model):
    __tablename__ = 'events'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    
    # Category and niche information
    category = db.Column(db.String(50), nullable=False)
    subcategory = db.Column(db.String(100))
    tags = db.Column(db.Text)  # JSON string of tags
    niche_score = db.Column(db.Integer, default=0)
    
    # AI-powered features
    embedding_vector = db.Column(db.Text)  # JSON string of text embedding
    popularity_score = db.Column(db.Float, default=0.0)
    engagement_rate = db.Column(db.Float, default=0.0)
    
    # Analytics tracking
    view_count = db.Column(db.Integer, default=0)
    unique_views = db.Column(db.Integer, default=0)
    share_count = db.Column(db.Integer, default=0)
    conversion_rate = db.Column(db.Float, default=0.0)
    
    # Event details
    max_attendees = db.Column(db.Integer, nullable=False)
    current_attendees = db.Column(db.Integer, default=0)
    skill_level = db.Column(db.String(20), default='all-levels')
    
    # Enhanced features
    virtual_link = db.Column(db.String(500))  # For hybrid events
    live_stream_url = db.Column(db.String(500))
    recording_url = db.Column(db.String(500))
    materials_url = db.Column(db.String(500))
    
    # Location
    venue_name = db.Column(db.String(200), nullable=False)
    address = db.Column(db.String(300), nullable=False)
    city = db.Column(db.String(100), nullable=False)
    state = db.Column(db.String(50), nullable=False)
    zip_code = db.Column(db.String(10), nullable=False)
    latitude = db.Column(db.Float)  # For location-based recommendations
    longitude = db.Column(db.Float)
    
    # Timing
    start_date = db.Column(db.DateTime, nullable=False)
    end_date = db.Column(db.DateTime, nullable=False)
    
    # Pricing
    is_free = db.Column(db.Boolean, default=True)
    price = db.Column(db.Float, default=0.0)
    
    # Event management
    organizer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    status = db.Column(db.String(20), default='published')
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    organizer = db.relationship('User', backref=db.backref('organized_events', lazy=True))
    attendees = db.relationship('User', secondary=event_attendees, lazy='subquery',
                              backref=db.backref('attended_events', lazy=True))

    def __repr__(self):
        return f'<Event {self.title}>'

    def to_dict(self):
        """Convert event to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'subcategory': self.subcategory,
            'tags': json.loads(self.tags) if self.tags else [],
            'niche_score': self.niche_score,
            'popularity_score': self.popularity_score,
            'engagement_rate': self.engagement_rate,
            'view_count': self.view_count,
            'max_attendees': self.max_attendees,
            'current_attendees': self.current_attendees,
            'skill_level': self.skill_level,
            'venue_name': self.venue_name,
            'address': self.address,
            'city': self.city,
            'state': self.state,
            'zip_code': self.zip_code,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'is_free': self.is_free,
            'price': self.price,
            'organizer_id': self.organizer_id,
            'status': self.status,
            'virtual_link': self.virtual_link,
            'live_stream_url': self.live_stream_url,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

    def get_tags_list(self):
        """Get tags as a list"""
        return json.loads(self.tags) if self.tags else []

    def set_tags_list(self, tags_list):
        """Set tags from a list"""
        self.tags = json.dumps(tags_list)

    def calculate_niche_score(self):
        """Calculate how niche this event is based on various factors"""
        score = 0
        
        # Base score on category rarity
        category_counts = db.session.query(Event).filter_by(category=self.category).count()
        if category_counts < 10:
            score += 30
        elif category_counts < 50:
            score += 20
        elif category_counts < 100:
            score += 10
        
        # Add score for specific subcategory
        if self.subcategory:
            subcat_counts = db.session.query(Event).filter_by(subcategory=self.subcategory).count()
            if subcat_counts < 5:
                score += 25
            elif subcat_counts < 20:
                score += 15
        
        # Add score for specific skill level requirements
        if self.skill_level in ['advanced', 'expert']:
            score += 15
        
        # Add score for smaller events (more intimate/niche)
        if self.max_attendees <= 20:
            score += 20
        elif self.max_attendees <= 50:
            score += 10
        
        # Add score for paid events (often more specialized)
        if not self.is_free:
            score += 10
        
        self.niche_score = min(score, 100)  # Cap at 100
        return self.niche_score

    def generate_text_embedding(self):
        """Generate text embedding for AI recommendations"""
        # Combine title, description, category, and tags for embedding
        text_content = f"{self.title} {self.description} {self.category}"
        if self.subcategory:
            text_content += f" {self.subcategory}"
        if self.tags:
            tags_list = self.get_tags_list()
            text_content += f" {' '.join(tags_list)}"
        
        # Simple TF-IDF based embedding (in production, use proper ML models)
        try:
            vectorizer = TfidfVectorizer(max_features=100, stop_words='english')
            # We need other events to create the vocabulary
            all_events = Event.query.all()
            if len(all_events) > 1:
                all_texts = [f"{e.title} {e.description} {e.category}" for e in all_events]
                tfidf_matrix = vectorizer.fit_transform(all_texts)
                
                # Find this event's index and get its vector
                event_index = next((i for i, e in enumerate(all_events) if e.id == self.id), -1)
                if event_index >= 0:
                    embedding = tfidf_matrix[event_index].toarray().flatten()
                    self.embedding_vector = json.dumps(embedding.tolist())
        except Exception as e:
            print(f"Error generating embedding: {e}")
            # Fallback to simple representation
            self.embedding_vector = json.dumps([0] * 100)

    def calculate_similarity_to(self, other_event):
        """Calculate similarity score to another event"""
        if not self.embedding_vector or not other_event.embedding_vector:
            return 0.0
        
        try:
            vec1 = np.array(json.loads(self.embedding_vector))
            vec2 = np.array(json.loads(other_event.embedding_vector))
            
            # Calculate cosine similarity
            similarity = cosine_similarity([vec1], [vec2])[0][0]
            return float(similarity)
        except:
            return 0.0

    def update_analytics(self, action_type):
        """Update analytics based on user actions"""
        if action_type == 'view':
            self.view_count += 1
        elif action_type == 'share':
            self.share_count += 1
        elif action_type == 'rsvp':
            # Update conversion rate
            if self.view_count > 0:
                rsvp_count = len(self.attendees)
                self.conversion_rate = (rsvp_count / self.view_count) * 100
        
        # Update engagement rate
        total_interactions = self.share_count + len(self.attendees)
        if self.view_count > 0:
            self.engagement_rate = (total_interactions / self.view_count) * 100
        
        db.session.commit()

    @staticmethod
    def get_trending_events(limit=10):
        """Get trending events based on engagement"""
        return Event.query.filter(
            Event.status == 'published',
            Event.start_date > datetime.utcnow()
        ).order_by(
            Event.engagement_rate.desc(),
            Event.popularity_score.desc()
        ).limit(limit).all()

    @staticmethod
    def get_recommendations_for_user(user, limit=10):
        """Get personalized event recommendations for a user"""
        # Get user's attended events
        attended_events = user.attended_events
        
        if not attended_events:
            # If no history, return trending events
            return Event.get_trending_events(limit)
        
        # Calculate average embedding of user's preferences
        user_embeddings = []
        for event in attended_events:
            if event.embedding_vector:
                try:
                    embedding = json.loads(event.embedding_vector)
                    user_embeddings.append(embedding)
                except:
                    continue
        
        if not user_embeddings:
            return Event.get_trending_events(limit)
        
        # Calculate user preference vector
        user_vector = np.mean(user_embeddings, axis=0)
        
        # Find similar events
        upcoming_events = Event.query.filter(
            Event.status == 'published',
            Event.start_date > datetime.utcnow(),
            ~Event.id.in_([e.id for e in attended_events])
        ).all()
        
        event_similarities = []
        for event in upcoming_events:
            if event.embedding_vector:
                try:
                    event_vector = np.array(json.loads(event.embedding_vector))
                    similarity = cosine_similarity([user_vector], [event_vector])[0][0]
                    event_similarities.append((event, similarity))
                except:
                    continue
        
        # Sort by similarity and return top events
        event_similarities.sort(key=lambda x: x[1], reverse=True)
        return [event for event, _ in event_similarities[:limit]]