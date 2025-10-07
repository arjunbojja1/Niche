from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.event import Event
from app.models.user import User
from datetime import datetime
from sqlalchemy import and_, or_

events_bp = Blueprint('events', __name__)

@events_bp.route('/', methods=['GET'])
def get_events():
    try:
        # Get query parameters
        category = request.args.get('category')
        city = request.args.get('city')
        state = request.args.get('state')
        max_price = request.args.get('max_price', type=float)
        skill_level = request.args.get('skill_level')
        sort_by = request.args.get('sort_by', 'niche_score')
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Build query
        query = Event.query.filter(
            Event.status == 'published',
            Event.start_date >= datetime.utcnow()
        )
        
        # Apply filters
        if category:
            query = query.filter(Event.category == category)
        if city:
            query = query.filter(Event.city.ilike(f'%{city}%'))
        if state:
            query = query.filter(Event.state.ilike(f'%{state}%'))
        if max_price is not None:
            query = query.filter(or_(Event.is_free == True, Event.price <= max_price))
        if skill_level and skill_level != 'all-levels':
            query = query.filter(or_(Event.skill_level == skill_level, Event.skill_level == 'all-levels'))
        
        # Apply sorting
        if sort_by == 'niche_score':
            query = query.order_by(Event.niche_score.desc())
        elif sort_by == 'date':
            query = query.order_by(Event.start_date.asc())
        elif sort_by == 'price':
            query = query.order_by(Event.price.asc())
        else:
            query = query.order_by(Event.niche_score.desc())
        
        # Paginate
        events = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'events': [event.to_dict() for event in events.items],
            'pagination': {
                'page': page,
                'pages': events.pages,
                'per_page': per_page,
                'total': events.total
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@events_bp.route('/recommendations', methods=['GET'])
@jwt_required()
def get_recommendations():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        limit = request.args.get('limit', 6, type=int)
        user_interests = user.get_interests()
        
        # Build recommendation query
        query = Event.query.filter(
            Event.status == 'published',
            Event.start_date >= datetime.utcnow(),
            Event.organizer_id != user.id  # Don't recommend own events
        )
        
        # Filter by user's location (same city/state)
        query = query.filter(
            Event.city == user.city,
            Event.state == user.state
        )
        
        # Filter by user interests
        if user_interests:
            interest_filters = []
            for interest in user_interests:
                interest_filters.append(Event.category == interest)
                interest_filters.append(Event.subcategory.ilike(f'%{interest}%'))
            query = query.filter(or_(*interest_filters))
        
        # Order by niche score and date
        recommendations = query.order_by(Event.niche_score.desc(), Event.start_date.asc()).limit(limit).all()
        
        return jsonify({
            'recommendations': [event.to_dict() for event in recommendations]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@events_bp.route('/<int:event_id>', methods=['GET'])
def get_event(event_id):
    try:
        event = Event.query.get(event_id)
        if not event:
            return jsonify({'error': 'Event not found'}), 404
        
        return jsonify({'event': event.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@events_bp.route('/', methods=['POST'])
@jwt_required()
def create_event():
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['title', 'description', 'category', 'max_attendees', 'venue_name', 
                          'address', 'city', 'state', 'zip_code', 'start_date', 'end_date']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'{field} is required'}), 400
        
        # Create event
        event = Event(
            title=data['title'],
            description=data['description'],
            category=data['category'],
            subcategory=data.get('subcategory', ''),
            max_attendees=min(data['max_attendees'], 50),  # Cap at 50 for niche events
            skill_level=data.get('skill_level', 'all-levels'),
            venue_name=data['venue_name'],
            address=data['address'],
            city=data['city'],
            state=data['state'],
            zip_code=data['zip_code'],
            start_date=datetime.fromisoformat(data['start_date'].replace('Z', '+00:00')),
            end_date=datetime.fromisoformat(data['end_date'].replace('Z', '+00:00')),
            is_free=data.get('is_free', True),
            price=min(data.get('price', 0.0), 25.0),  # Cap at $25 for niche events
            organizer_id=user_id
        )
        
        # Set tags if provided
        if data.get('tags'):
            event.set_tags(data['tags'])
        
        # Calculate niche score
        event.calculate_niche_score()
        
        db.session.add(event)
        db.session.commit()
        
        return jsonify({
            'message': 'Event created successfully',
            'event': event.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@events_bp.route('/<int:event_id>/join', methods=['POST'])
@jwt_required()
def join_event(event_id):
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        event = Event.query.get(event_id)
        
        if not event:
            return jsonify({'error': 'Event not found'}), 404
        
        if event.current_attendees >= event.max_attendees:
            return jsonify({'error': 'Event is full'}), 400
        
        if user in event.attendees:
            return jsonify({'error': 'Already joined this event'}), 400
        
        # Add user to event
        event.attendees.append(user)
        event.current_attendees += 1
        db.session.commit()
        
        return jsonify({'message': 'Successfully joined event'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@events_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all available niche categories"""
    categories = [
        'indie-music', 'tabletop-games', 'board-games', 'vintage-collecting',
        'urban-sketching', 'fermentation', 'rare-books', 'analog-photography',
        'miniature-painting', 'origami', 'birdwatching', 'mushroom-foraging',
        'pottery', 'calligraphy', 'experimental-cooking', 'linguistics',
        'astronomy', 'geocaching', 'ukulele', 'knitting', 'soap-making',
        'terrarium-building', 'zine-making', 'letterpress'
    ]
    
    return jsonify({'categories': categories}), 200