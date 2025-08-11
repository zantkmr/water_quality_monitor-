from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import json

Base = declarative_base()

class Prediction(Base):
    __tablename__ = 'predictions'

    id = Column(Integer, primary_key=True, index=True)
    inputs = Column(String)  # store JSON string of input values
    potable = Column(Boolean)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "inputs": json.loads(self.inputs),
            "potable": self.potable,
            "created_at": self.created_at.isoformat()
        }
